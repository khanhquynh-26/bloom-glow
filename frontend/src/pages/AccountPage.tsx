
import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User,
  Package,
  Heart,
  MapPin,
  LogOut,
  ChevronRight,
  Camera,
  ShoppingBag,
  Clock,
  CheckCircle,
  Truck,
  XCircle,
  Upload,
  ImagePlus,
} from 'lucide-react';

import { useAuth } from '../hooks/useAuth';
import './AccountPage.css';

type TabType = 'profile' | 'orders' | 'wishlist' | 'addresses';

export default function AccountPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [activeTab, setActiveTab] = useState<TabType>('profile');
  const [avatar, setAvatar] = useState<string | null>(null);

  const uploadInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  // Mỗi tài khoản có một ảnh đại diện riêng trên trình duyệt
  const avatarStorageKey = `bloom_avatar_${user?.email || 'guest'}`;

  // Đọc avatar đã lưu
  useEffect(() => {
    const savedAvatar = localStorage.getItem(avatarStorageKey);
    setAvatar(savedAvatar);
  }, [avatarStorageKey]);

  // Chọn và lưu ảnh
  const handleAvatarChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Vui lòng chọn một tệp hình ảnh hợp lệ.');
      event.target.value = '';
      return;
    }

    // Giới hạn 2MB để tránh vượt dung lượng localStorage
    if (file.size > 2 * 1024 * 1024) {
      alert('Ảnh không được vượt quá 2MB. Vui lòng chọn ảnh khác.');
      event.target.value = '';
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result !== 'string') return;

      try {
        localStorage.setItem(avatarStorageKey, reader.result);
        setAvatar(reader.result);
      } catch {
        alert('Không thể lưu ảnh. Vui lòng chọn ảnh có dung lượng nhỏ hơn.');
      }
    };

    reader.onerror = () => {
      alert('Không thể đọc ảnh. Vui lòng thử lại.');
    };

    reader.readAsDataURL(file);

    // Cho phép chọn lại cùng một ảnh
    event.target.value = '';
  };

  const handleRemoveAvatar = () => {
    localStorage.removeItem(avatarStorageKey);
    setAvatar(null);
  };

  const menuItems = [
    { id: 'profile', label: 'Thông tin tài khoản', icon: User },
    { id: 'orders', label: 'Đơn hàng của tôi', icon: Package },
    { id: 'wishlist', label: 'Sản phẩm yêu thích', icon: Heart },
    { id: 'addresses', label: 'Địa chỉ giao hàng', icon: MapPin },
  ] as const;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const fullName =
    user?.fullName ||
    user?.name ||
    'Khách hàng Bloom & Glow';

  const email = user?.email || 'Chưa cập nhật email';
  const phone = user?.phone || 'Chưa cập nhật số điện thoại';

  return (
    <main className="account-page">
      <div className="account-container">

        {/* Sidebar */}
        <aside className="account-sidebar">
          <div className="account-user-card">

            {/* Avatar */}
            <div className="account-avatar-wrapper">
              <div className="account-avatar">
                {avatar ? (
                  <img
                    src={avatar}
                    alt="Ảnh đại diện"
                    className="account-avatar-image"
                  />
                ) : (
                  <User size={34} />
                )}
              </div>

              <button
                type="button"
                className="account-camera"
                onClick={() => uploadInputRef.current?.click()}
                title="Thay ảnh đại diện"
              >
                <Camera size={15} />
              </button>
            </div>

            {/* Input tải ảnh */}
            <input
              ref={uploadInputRef}
              type="file"
              accept="image/*"
              hidden
              onChange={handleAvatarChange}
            />

            {/* Input chụp ảnh */}
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="user"
              hidden
              onChange={handleAvatarChange}
            />

            {/* Avatar actions */}
            <div className="account-avatar-actions">
              <button
                type="button"
                onClick={() => uploadInputRef.current?.click()}
              >
                <Upload size={14} />
                Tải ảnh lên
              </button>

              <button
                type="button"
                onClick={() => cameraInputRef.current?.click()}
              >
                <Camera size={14} />
                Chụp ảnh
              </button>
            </div>

            {avatar && (
              <button
                type="button"
                className="account-remove-avatar"
                onClick={handleRemoveAvatar}
              >
                Xóa ảnh đại diện
              </button>
            )}

            <h3>{fullName}</h3>
            <p>{email}</p>
            <span className="account-member">Bloom & Glow Member</span>
          </div>

          <nav className="account-menu">
            {menuItems.map((item) => {
              const Icon = item.icon;

              return (
                <button
                  key={item.id}
                  className={`account-menu-item ${
                    activeTab === item.id ? 'active' : ''
                  }`}
                  onClick={() => setActiveTab(item.id)}
                >
                  <Icon size={19} />
                  <span>{item.label}</span>
                  <ChevronRight size={16} className="account-menu-arrow" />
                </button>
              );
            })}

            <div className="account-menu-divider" />

            <button
              className="account-menu-item account-logout"
              onClick={handleLogout}
            >
              <LogOut size={19} />
              <span>Đăng xuất</span>
            </button>
          </nav>
        </aside>

        {/* Main content */}
        <section className="account-content">

          {/* PROFILE */}
          {activeTab === 'profile' && (
            <div className="account-panel">
              <div className="account-panel-heading">
                <div>
                  <span className="account-eyebrow">PERSONAL INFORMATION</span>
                  <h2>Thông tin cá nhân</h2>
                  <p>Thông tin tài khoản của bạn.</p>
                </div>
                <User size={25} />
              </div>

              <div className="account-info-grid">
                <div className="account-info-item">
                  <label>Họ và tên</label>
                  <div>{fullName}</div>
                </div>

                <div className="account-info-item">
                  <label>Email</label>
                  <div>{email}</div>
                </div>

                <div className="account-info-item">
                  <label>Số điện thoại</label>
                  <div>{phone}</div>
                </div>

                <div className="account-info-item">
                  <label>Loại tài khoản</label>
                  <div>Khách hàng</div>
                </div>
              </div>

              <div className="account-note">
                <span>♡</span>
                <p>
                  Cảm ơn bạn đã đồng hành cùng Bloom & Glow.
                  Chúng tôi luôn mong muốn mang đến những trải nghiệm
                  mua sắm thật đặc biệt cho bạn.
                </p>
              </div>
            </div>
          )}

          {/* ORDERS */}
          {activeTab === 'orders' && (
            <div className="account-panel">
              <div className="account-panel-heading">
                <div>
                  <span className="account-eyebrow">MY ORDERS</span>
                  <h2>Đơn hàng của tôi</h2>
                  <p>Theo dõi trạng thái các đơn hàng của bạn.</p>
                </div>
                <Package size={25} />
              </div>

              <div className="account-order-empty">
                <div className="account-empty-icon">
                  <ShoppingBag size={42} />
                </div>
                <h3>Bạn chưa có đơn hàng nào</h3>
                <p>Những món quà xinh xắn đang chờ bạn khám phá.</p>
                <button onClick={() => navigate('/products')}>
                  Khám phá sản phẩm
                  <ChevronRight size={17} />
                </button>
              </div>

              <div className="account-order-status">
                <div><Clock size={18} /><span>Chờ xác nhận</span></div>
                <div><Package size={18} /><span>Đang chuẩn bị</span></div>
                <div><Truck size={18} /><span>Đang giao hàng</span></div>
                <div><CheckCircle size={18} /><span>Đã hoàn thành</span></div>
                <div><XCircle size={18} /><span>Đã hủy</span></div>
              </div>
            </div>
          )}

          {/* WISHLIST */}
          {activeTab === 'wishlist' && (
            <div className="account-panel">
              <div className="account-panel-heading">
                <div>
                  <span className="account-eyebrow">MY WISHLIST</span>
                  <h2>Sản phẩm yêu thích</h2>
                  <p>Những sản phẩm bạn muốn lưu lại.</p>
                </div>
                <Heart size={25} />
              </div>

              <div className="account-order-empty">
                <div className="account-empty-icon">
                  <Heart size={42} />
                </div>
                <h3>Danh sách yêu thích đang trống</h3>
                <p>
                  Hãy lưu lại những sản phẩm bạn yêu thích để
                  dễ dàng tìm thấy chúng sau này.
                </p>
                <button onClick={() => navigate('/products')}>
                  Khám phá sản phẩm
                  <ChevronRight size={17} />
                </button>
              </div>
            </div>
          )}

          {/* ADDRESSES */}
          {activeTab === 'addresses' && (
            <div className="account-panel">
              <div className="account-panel-heading">
                <div>
                  <span className="account-eyebrow">DELIVERY ADDRESS</span>
                  <h2>Địa chỉ giao hàng</h2>
                  <p>Quản lý địa chỉ nhận hàng của bạn.</p>
                </div>
                <MapPin size={25} />
              </div>

              <div className="account-order-empty">
                <div className="account-empty-icon">
                  <MapPin size={42} />
                </div>
                <h3>Chưa có địa chỉ giao hàng</h3>
                <p>
                  Địa chỉ giao hàng sẽ giúp quá trình đặt hàng
                  của bạn thuận tiện hơn.
                </p>
              </div>
            </div>
          )}

        </section>
      </div>

      {/* Bottom banner */}
      <section className="account-bottom-banner">
        <span>WITH LOVE FROM BLOOM & GLOW</span>
        <h2>Make Every Moment Bloom</h2>
        <p>Trao yêu thương qua từng món quà nhỏ.</p>
      </section>
    </main>
  );
}
