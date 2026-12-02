
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';

import productsService from '../services/products.service';
import type { Product, ProductOccasion } from '../types';
import ProductCard from '../components/product/ProductCard';

const collections: {
  value: ProductOccasion | '';
  label: string;
}[] = [
  { value: '', label: 'Tất cả bộ sưu tập' },
  { value: 'birthday', label: 'Sinh nhật' },
  { value: 'christmas', label: 'Giáng sinh' },
  { value: 'confession', label: 'Tỏ tình' },
  { value: 'anniversary', label: 'Kỷ niệm' },
  { value: 'special', label: 'Dịp đặc biệt' },
];

const occasionTitles: Record<ProductOccasion, string> = {
  birthday: 'Quà tặng sinh nhật',
  christmas: 'Quà tặng Giáng sinh',
  confession: 'Quà tặng tỏ tình',
  anniversary: 'Quà tặng kỷ niệm',
  special: 'Quà tặng dịp đặc biệt',
};

const validOccasions: ProductOccasion[] = [
  'birthday',
  'christmas',
  'confession',
  'anniversary',
  'special',
];

function CollectionsPage() {
  const [searchParams] = useSearchParams();

  const occasionParam = searchParams.get('occasion');

  const occasion =
    occasionParam && validOccasions.includes(occasionParam as ProductOccasion)
      ? (occasionParam as ProductOccasion)
      : undefined;

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError('');

        const result = await productsService.getAll({
          occasion,
          status: 'active',
          limit: 100,
        });

        const filteredProducts = occasion
          ? result.data.filter((product) => product.occasion === occasion)
          : result.data.filter(
              (product) =>
                product.occasion &&
                validOccasions.includes(product.occasion)
            );

        setProducts(filteredProducts);
      } catch (err) {
        console.error('Lỗi tải sản phẩm:', err);
        setError('Không thể tải sản phẩm. Vui lòng thử lại sau.');
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [occasion]);

  const pageTitle = occasion
    ? occasionTitles[occasion]
    : 'Tất cả bộ sưu tập';

  return (
    <section className="container page-container">

      <div className="collection-intro">
        <p>BLOOM & GLOW COLLECTION</p>
        <h1>{pageTitle}</h1>
        <p>
          Trao gửi yêu thương qua những món quà ý nghĩa,
          được lựa chọn dành riêng cho từng dịp đặc biệt.
        </p>
      </div>

      <div className="collection-navigation">
        <h2>Khám phá theo dịp</h2>

        <div className="collection-tabs">
          {collections.map((item) => {
            const isActive = item.value === (occasion || '');

            const link = item.value
              ? `/collections?occasion=${item.value}`
              : '/collections';

            return (
              <Link
                key={item.value || 'all'}
                to={link}
                className={`collection-tab ${isActive ? 'active' : ''}`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      </div>

      <div className="collection-result-heading">
        <h2>{occasion ? occasionTitles[occasion] : 'Tất cả sản phẩm trong bộ sưu tập'}</h2>
        {!loading && !error && (
          <span className="collection-result-count">
            {products.length} sản phẩm
          </span>
        )}
      </div>

      {loading && <p>Đang tải sản phẩm...</p>}

      {!loading && error && <p>{error}</p>}

      {!loading && !error && products.length === 0 && (
        <p>Hiện chưa có sản phẩm trong bộ sưu tập này.</p>
      )}

      {!loading && !error && products.length > 0 && (
        <div className="product-grid">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}

    </section>
  );
}

export default CollectionsPage;
