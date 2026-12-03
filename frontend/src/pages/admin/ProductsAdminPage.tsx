
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Plus, Search, Pencil, Trash2, X, ChevronLeft, ChevronRight } from 'lucide-react';
import api from '../../services/api';
import type { Product } from '../../types/product.types';

const PAGE_SIZE = 20;

const initialForm = {
  name: '',
  slug: '',
  description: '',
  price: '',
  stock: 0,
  categoryId: 0,
  imageUrl: '',
  status: 'active' as 'active' | 'inactive',
};

interface ProductMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

const getErrorMessage = (error: unknown): string => {
  if (typeof error === 'object' && error !== null && 'response' in error) {
    const response = (
      error as {
        response?: {
          status?: number;
          data?: { message?: string | string[] };
        };
      }
    ).response;

    const message = response?.data?.message;

    if (Array.isArray(message)) return message.join('\n');
    if (message) return message;
    if (response?.status) {
      return `Yêu cầu thất bại. Mã lỗi: ${response.status}`;
    }
  }

  if (error instanceof Error) return error.message;

  return 'Đã xảy ra lỗi không xác định.';
};

function ProductsAdminPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [keyword, setKeyword] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState<ProductMeta>({
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
    totalPages: 1,
  });

  // Tải danh sách sản phẩm theo trang
  const fetchProducts = async (targetPage = page) => {
    setLoading(true);

    try {
      const response = await api.get('/products', {
        params: {
          page: targetPage,
          limit: PAGE_SIZE,
        },
      });

      const data = response.data;

      const productList = Array.isArray(data)
        ? data
        : data?.items ?? data?.data ?? [];

      setProducts(Array.isArray(productList) ? productList : []);

      if (data?.meta) {
        setMeta({
          page: Number(data.meta.page) || targetPage,
          limit: Number(data.meta.limit) || PAGE_SIZE,
          total: Number(data.meta.total) || 0,
          totalPages: Math.max(1, Number(data.meta.totalPages) || 1),
        });
      } else {
        setMeta({
          page: 1,
          limit: PAGE_SIZE,
          total: productList.length,
          totalPages: 1,
        });
      }
    } catch (error) {
      console.error('Không thể tải sản phẩm:', error);
      alert('Không thể tải danh sách sản phẩm: ' + getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts(page);
  }, [page]);

  // Tìm kiếm trên toàn bộ sản phẩm đã tải
  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(keyword.toLowerCase())
  );

  const openCreateForm = () => {
    setEditingId(null);
    setForm({ ...initialForm });
    setShowForm(true);
  };

  const openEditForm = (product: Product) => {
    setEditingId(product.id);

    setForm({
      name: product.name,
      slug: product.slug,
      description: product.description || '',
      price: String(product.price),
      stock: Number(product.stock),
      categoryId: Number(product.categoryId),
      imageUrl: product.imageUrl || '',
      status: product.status,
    });

    setShowForm(true);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (saving) return;

    const trimmedName = form.name.trim();
    const trimmedSlug = form.slug.trim();
    const trimmedDescription = form.description.trim();
    const trimmedImageUrl = form.imageUrl.trim();

    if (!trimmedName || !trimmedSlug) {
      alert('Vui lòng nhập tên sản phẩm và slug.');
      return;
    }

    if (!trimmedDescription) {
      alert('Vui lòng nhập mô tả sản phẩm.');
      return;
    }

    if (!trimmedImageUrl) {
      alert('Vui lòng nhập URL hình ảnh.');
      return;
    }

    if (!/^\d+$/.test(form.price.trim())) {
      alert('Giá bán phải là số nguyên. Ví dụ: 320000');
      return;
    }

    const price = Number(form.price);

    if (!Number.isSafeInteger(price) || price < 0) {
      alert('Giá bán không hợp lệ.');
      return;
    }

    if (!Number.isInteger(form.stock) || form.stock < 0) {
      alert('Số lượng tồn kho phải là số nguyên không âm.');
      return;
    }

    if (!Number.isInteger(form.categoryId) || form.categoryId <= 0) {
      alert('Vui lòng nhập ID danh mục hợp lệ.');
      return;
    }

    const payload = {
      name: trimmedName,
      slug: trimmedSlug,
      description: trimmedDescription,
      price: String(price),
      stock: form.stock,
      categoryId: form.categoryId,
      imageUrl: trimmedImageUrl,
      status: form.status,
    };

    setSaving(true);

    try {
      if (editingId !== null) {
        await api.put(`/products/${editingId}`, payload);
        alert('Cập nhật sản phẩm thành công!');
      } else {
        await api.post('/products', payload);
        alert('Thêm sản phẩm thành công!');
      }

      setShowForm(false);
      setForm({ ...initialForm });
      setEditingId(null);

      // Sau khi thêm sản phẩm, về trang đầu để thấy sản phẩm mới
      if (editingId === null && page !== 1) {
        setPage(1);
      } else {
        await fetchProducts(page);
      }
    } catch (error) {
      console.error('Không thể lưu sản phẩm:', error);

      alert(
        `${editingId !== null ? 'Cập nhật' : 'Thêm'} sản phẩm thất bại:\n${getErrorMessage(error)}`
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    const confirmed = window.confirm(
      'Bạn có chắc chắn muốn xóa sản phẩm này?'
    );

    if (!confirmed) return;

    try {
      await api.delete(`/products/${id}`);
      alert('Xóa sản phẩm thành công!');

      // Nếu trang hiện tại chỉ còn một sản phẩm thì lùi về trang trước
      if (products.length === 1 && page > 1) {
        setPage((current) => current - 1);
      } else {
        await fetchProducts(page);
      }
    } catch (error) {
      console.error('Không thể xóa sản phẩm:', error);

      alert(
        'Xóa sản phẩm thất bại:\n' +
        getErrorMessage(error) +
        '\n\nNếu sản phẩm đã có trong đơn hàng hoặc giỏ hàng, hệ thống có thể không cho phép xóa do ràng buộc dữ liệu.'
      );
    }
  };

  const formatCurrency = (value: string) =>
    Number(value).toLocaleString('vi-VN') + ' ₫';

  return (
    <div className="admin-page">
      <div className="admin-page-heading">
        <div>
          <h1>Quản lý sản phẩm</h1>
          <p>Quản lý các sản phẩm hoa, nến thơm và quà tặng.</p>
        </div>

        <button className="admin-primary-btn" onClick={openCreateForm}>
          <Plus size={18} /> Thêm sản phẩm
        </button>
      </div>

      <div className="admin-toolbar">
        <div className="admin-search">
          <Search size={18} />
          <input
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Tìm kiếm trong trang hiện tại..."
          />
        </div>
      </div>

      {showForm && (
        <div className="admin-form-card">
          <div className="admin-section-heading">
            <h2>
              {editingId !== null
                ? 'Cập nhật sản phẩm'
                : 'Thêm sản phẩm mới'}
            </h2>

            <button
              className="admin-icon-btn"
              onClick={() => setShowForm(false)}
              type="button"
              disabled={saving}
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="admin-form-grid">
            <label>
              Tên sản phẩm
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Nhập tên sản phẩm"
              />
            </label>

            <label>
              Slug
              <input
                required
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                placeholder="ten-san-pham"
              />
            </label>

            <label>
              Giá bán (VNĐ)
              <input
                required
                type="number"
                min="0"
                step="1"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                placeholder="Ví dụ: 320000"
              />
              <small>Nhập số nguyên, không dùng dấu chấm hoặc dấu phẩy.</small>
            </label>

            <label>
              Số lượng tồn kho
              <input
                required
                type="number"
                min="0"
                step="1"
                value={form.stock}
                onChange={(e) =>
                  setForm({ ...form, stock: Number(e.target.value) })
                }
              />
            </label>

            <label>
              ID danh mục
              <input
                required
                type="number"
                min="1"
                step="1"
                value={form.categoryId || ''}
                onChange={(e) =>
                  setForm({
                    ...form,
                    categoryId: e.target.value ? Number(e.target.value) : 0,
                  })
                }
                placeholder="Nhập ID danh mục có trong database"
              />
            </label>

            <label>
              URL hình ảnh
              <input
                required
                type="url"
                value={form.imageUrl}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                placeholder="https://example.com/image.jpg"
              />
            </label>

            <label>
              Trạng thái
              <select
                value={form.status}
                onChange={(e) =>
                  setForm({
                    ...form,
                    status: e.target.value as 'active' | 'inactive',
                  })
                }
              >
                <option value="active">Đang hoạt động</option>
                <option value="inactive">Ngừng hoạt động</option>
              </select>
            </label>

            <label className="admin-full-width">
              Mô tả
              <textarea
                required
                rows={4}
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Nhập mô tả sản phẩm..."
              />
            </label>

            <div className="admin-form-actions admin-full-width">
              <button
                type="button"
                className="admin-secondary-btn"
                onClick={() => setShowForm(false)}
                disabled={saving}
              >
                Hủy
              </button>

              <button
                type="submit"
                className="admin-primary-btn"
                disabled={saving}
              >
                {saving
                  ? 'Đang lưu...'
                  : editingId !== null
                    ? 'Cập nhật sản phẩm'
                    : 'Lưu sản phẩm'}
              </button>
            </div>
          </form>
        </div>
      )}

      <section className="admin-section">
        {loading ? (
          <p className="admin-empty">Đang tải sản phẩm...</p>
        ) : filteredProducts.length === 0 ? (
          <p className="admin-empty">Không tìm thấy sản phẩm.</p>
        ) : (
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Sản phẩm</th>
                  <th>Giá</th>
                  <th>Tồn kho</th>
                  <th>Trạng thái</th>
                  <th>Thao tác</th>
                </tr>
              </thead>

              <tbody>
                {filteredProducts.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <div className="admin-product-cell">
                        {product.imageUrl && (
                          <img src={product.imageUrl} alt={product.name} />
                        )}
                        <span>{product.name}</span>
                      </div>
                    </td>

                    <td>{formatCurrency(product.price)}</td>
                    <td>{product.stock}</td>

                    <td>
                      <span className={`status-badge status-${product.status}`}>
                        {product.status === 'active' ? 'Đang bán' : 'Ngừng bán'}
                      </span>
                    </td>

                    <td>
                      <div className="admin-actions">
                        <button
                          className="admin-icon-btn"
                          title="Sửa"
                          onClick={() => openEditForm(product)}
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          className="admin-icon-btn danger"
                          title="Xóa"
                          onClick={() => handleDelete(product.id)}
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* PHÂN TRANG */}
        {!loading && meta.total > 0 && (
          <div className="admin-pagination">
            <span>
              Tổng cộng <strong>{meta.total}</strong> sản phẩm
              {' · '}
              Trang <strong>{page}</strong> / <strong>{meta.totalPages}</strong>
            </span>

            <div className="admin-pagination-actions">
              <button
                type="button"
                className="admin-secondary-btn"
                disabled={page <= 1}
                onClick={() => setPage((current) => current - 1)}
              >
                <ChevronLeft size={17} />
                Trước
              </button>

              <button
                type="button"
                className="admin-secondary-btn"
                disabled={page >= meta.totalPages}
                onClick={() => setPage((current) => current + 1)}
              >
                Sau
                <ChevronRight size={17} />
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

export default ProductsAdminPage;
