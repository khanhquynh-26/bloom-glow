import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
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
} from 'lucide-react';

import { useAuth } from '../hooks/useAuth';
import './AccountPage.css';

type TabType = 'profile' | 'orders' | 'wishlist' | 'addresses';

interface OrderRecord {
  id: string | number;
  orderCode?: string;
  createdAt?: string;
  fullName?: string;
  phone?: string;
  address?: string;
  shippingAddress?: string;
  note?: string;
  paymentMethod?: string;
  status?: string;
  totalAmount?: number;
}

const ORDER_STATUS_LABEL: Record<string, string> = {
  PENDING: 'Chờ xác nhận',
  PROCESSING: 'Đang chuẩn bị',
  SHIPPING: 'Đang giao hàng',
  COMPLETED: 'Đã hoàn thành',
  CANCELLED: 'Đã hủy',
};

export default function AccountPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();

  const initialTab: TabType =
    location.pathname.includes('/orders') ||
    (location.state as { tab?: TabType } | null)?.tab === 'orders'
      ? 'orders'
      : 'profile';

  const [activeTab, setActiveTab] = useState<TabType>(initialTab);
  const [avatar, setAvatar] = useState<string | null>(null);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loadingOrders, setLoadingOrders] = useState<boolean>(false);

  const uploadInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  // Đồng bộ tab nếu điều hướng vào /account/orders hoặc truyền state tab: 'orders'
  useEffect(() => {
    const stateTab = (location.state as { tab?: TabType } | null)?.tab;
    if (location.pathname.includes('/orders') || stateTab === 'orders') {
      setActiveTab('orders');
    }
  }, [location.pathname, location.state]);

  // Mỗi tài khoản có một ảnh đại diện riêng trên trình duyệt
  const avatarStorageKey = `bloom_avatar_${user?.email || 'guest'}`;

  // Đọc avatar đã lưu
  useEffect(() => {
    const savedAvatar = localStorage.getItem(avatarStorageKey);
    setAvatar(savedAvatar);
  }, [avatarStorageKey]);

  // Tải danh sách đơn hàng (từ localStorage đơn vừa đặt + API backend nếu có)
  useEffect(() => {
    if (activeTab !== 'orders') return;

    let isMounted = true;

    const loadOrders = async () => {
      setLoadingOrders(true);

      let localOrders: OrderRecord[] = [];
      try {
        const parsed = JSON.parse(
          localStorage.getItem('bloom_glow_orders') || '[]',
        );
        if (Array.isArray(parsed)) {
          localOrders = parsed;
        }
      } catch {
        localOrders = [];
      }

      let apiOrders: OrderRecord[] = [];
      try {
        const token =
          localStorage.getItem('token') || localStorage.getItem('accessToken');
        const res = await fetch('http://localhost:3001/api/orders', {
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        });

        if (res.ok) {
          const json = await res.json();
          const raw = Array.isArray(json)
            ? json
            : json?.data?.items || json?.data || [];
          if (Array.isArray(raw)) {
            apiOrders = raw;
          }
        }
      } catch {
        apiOrders = [];
      }

      const mergedMap = new Map<string, OrderRecord>();
      [...localOrders, ...apiOrders].forEach((ord) => {
        const key = String(ord.orderCode || ord.id);
        if (!mergedMap.has(key)) {
          mergedMap.set(key, ord);
        }
      });

      const mergedList = Array.from(mergedMap.values()).sort((a, b) => {
        const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return timeB - timeA;
      });

      if (isMounted) {
        setOrders(mergedList);
        setLoadingOrders(false);
      }
    };

    loadOrders();

    return () => {
      isMounted = false;
    };
  }, [activeTab]);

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

  const fullName = user?.fullName || 'Khách hàng Bloom & Glow';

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

              {loadingOrders ? (
                <div className="account-order-empty">
                  <p>Đang tải danh sách đơn hàng...</p>
                </div>
              ) : orders.length === 0 ? (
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
              ) : (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '14px',
                    marginTop: '16px',
                  }}
                >
                  {orders.map((order) => {
                    const statusKey = String(order.status || 'PENDING').toUpperCase();
                    const statusText = ORDER_STATUS_LABEL[statusKey] || statusKey;

                    return (
                      <div
                        key={String(order.orderCode || order.id)}
                        style={{
                          border: '1.5px solid #F3C6D0',
                          borderRadius: '16px',
                          padding: '16px 20px',
                          backgroundColor: '#FFF9FA',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: '12px',
                            flexWrap: 'wrap',
                          }}
                        >
                          <strong>Mã đơn: #{order.orderCode || order.id}</strong>
                          <span style={{ color: '#C8526B', fontWeight: 600, fontSize: '13.5px' }}>
                            {order.paymentMethod === 'BANKING'
                              ? 'Chuyển khoản / QR'
                              : 'COD'}{' '}
                            • {statusText}
                          </span>
                        </div>

                        {order.createdAt && (
                          <p style={{ margin: '4px 0 0', fontSize: '12.5px', color: '#8C626D' }}>
                            Ngày đặt: {new Date(order.createdAt).toLocaleString('vi-VN')}
                          </p>
                        )}

                        <p style={{ margin: '8px 0 4px', fontSize: '13.5px', color: '#4A353B' }}>
                          Người nhận:{' '}
                          <strong>{order.fullName || order.shippingAddress || fullName}</strong>
                          {order.phone ? ` • ${order.phone}` : ''}
                        </p>

                        {(order.address || order.shippingAddress) && (
                          <p style={{ margin: '0 0 6px', fontSize: '13px', color: '#6E4550' }}>
                            Địa chỉ: {order.address || order.shippingAddress}
                          </p>
                        )}

                        {order.note && (
                          <p style={{ margin: '0 0 6px', fontSize: '13px', color: '#7D545E', fontStyle: 'italic' }}>
                            Lời nhắn: &ldquo;{order.note}&rdquo;
                          </p>
                        )}

                        <p style={{ margin: 0, fontSize: '14.5px', fontWeight: 600, color: '#5C2C38' }}>
                          Tổng tiền: {Number(order.totalAmount || 0).toLocaleString('vi-VN')} đ
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}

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