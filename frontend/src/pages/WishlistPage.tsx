
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Trash2, ArrowRight } from 'lucide-react';

import api from '../services/api';
import { useWishlist } from '../hooks/useWishlist';
import type { Product } from '../types';

import './WishlistPage.css';

function WishlistPage() {
  const {
    wishlist,
    removeFromWishlist,
  } = useWishlist();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError('');

        const response = await api.get('/products');
        const result = response.data;

        const productList: Product[] = Array.isArray(result)
          ? result
          : Array.isArray(result?.items)
            ? result.items
            : Array.isArray(result?.data)
              ? result.data
              : Array.isArray(result?.data?.items)
                ? result.data.items
                : [];

        if (active) {
          setProducts(productList);
        }
      } catch (err) {
        console.error('Không thể tải sản phẩm:', err);

        if (active) {
          setError('Không thể tải danh sách sản phẩm. Vui lòng thử lại.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchProducts();

    return () => {
      active = false;
    };
  }, []);

  const favoriteProducts = products.filter((product) =>
    wishlist.includes(Number(product.id))
  );

  const formatCurrency = (price: string | number) => {
    return Number(price).toLocaleString('vi-VN') + ' ₫';
  };

  return (
    <div className="wishlist-page">

      {/* Heading */}
      <section className="wishlist-heading">
        <span className="wishlist-eyebrow">
          BLOOM & GLOW · YOUR FAVORITES
        </span>

        <h1>Sản phẩm yêu thích</h1>

        <p>
          Những món quà bạn yêu thích được lưu giữ tại đây.
          Hãy chọn điều khiến bạn mỉm cười.
        </p>
      </section>

      {/* Main content */}
      <main className="wishlist-container">

        <div className="wishlist-title-row">
          <div>
            <h2>Danh sách của bạn</h2>
            <p>
              {wishlist.length} sản phẩm đã được lưu
            </p>
          </div>

          <div className="wishlist-count">
            <Heart size={17} />
            <span>{wishlist.length}</span>
          </div>
        </div>

        {/* Loading */}
        {loading ? (
          <div className="wishlist-message">
            <div className="wishlist-loading" />
            <p>Đang tải sản phẩm yêu thích...</p>
          </div>
        ) : error ? (
          <div className="wishlist-message">
            <p>{error}</p>
            <button onClick={() => window.location.reload()}>
              Thử lại
            </button>
          </div>
        ) : wishlist.length === 0 ? (
          /* Empty wishlist */
          <div className="wishlist-empty">
            <div className="wishlist-empty-icon">
              <Heart size={38} strokeWidth={1.3} />
            </div>

            <h3>Chưa có sản phẩm yêu thích</h3>

            <p>
              Bạn chưa lưu sản phẩm nào.
              Hãy khám phá bộ sưu tập hoa tươi và nến thơm
              để tìm thấy món quà dành riêng cho mình nhé.
            </p>

            <Link to="/products" className="wishlist-shop-button">
              <ShoppingBag size={17} />
              Khám phá sản phẩm
              <ArrowRight size={16} />
            </Link>
          </div>
        ) : favoriteProducts.length === 0 ? (
          <div className="wishlist-message">
            <p>
              Không tìm thấy thông tin sản phẩm đã yêu thích.
              Có thể sản phẩm đã bị xóa khỏi cửa hàng.
            </p>
          </div>
        ) : (
          /* Product grid */
          <div className="wishlist-grid">
            {favoriteProducts.map((product) => (
              <article className="wishlist-card" key={product.id}>
                <div className="wishlist-image-wrapper">

                  {product.imageUrl ? (
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="wishlist-image"
                    />
                  ) : (
                    <div className="wishlist-no-image">
                      <ShoppingBag size={35} />
                    </div>
                  )}

                  <button
                    type="button"
                    className="wishlist-remove"
                    title="Bỏ yêu thích"
                    aria-label={`Bỏ yêu thích ${product.name}`}
                    onClick={() => removeFromWishlist(Number(product.id))}
                  >
                    <Heart size={18} fill="currentColor" />
                  </button>
                </div>

                <div className="wishlist-card-content">
                  <h3>{product.name}</h3>

                  <p className="wishlist-price">
                    {formatCurrency(product.price)}
                  </p>

                  <div className="wishlist-card-actions">
                    <Link
                      to={`/products/${product.slug}`}
                      className="wishlist-detail-button"
                    >
                      Xem sản phẩm
                      <ArrowRight size={15} />
                    </Link>

                    <button
                      type="button"
                      className="wishlist-delete-button"
                      title="Xóa khỏi yêu thích"
                      onClick={() => removeFromWishlist(Number(product.id))}
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

      </main>

      {/* Bottom banner */}
      <section className="wishlist-bottom-banner">
        <span>A LITTLE SOMETHING SPECIAL</span>
        <h2>Make every moment bloom.</h2>
        <p>
          Những điều nhỏ bé đôi khi lại mang đến niềm vui lớn nhất.
        </p>
        <Link to="/products">
          Tiếp tục mua sắm
          <ArrowRight size={16} />
        </Link>
      </section>

    </div>
  );
}

export default WishlistPage;
