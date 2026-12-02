
import { useState } from 'react';
import { UserRound, ChevronDown, CheckCircle2, X } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import './UserMenu.css';

function UserMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();

      setIsOpen(false);
      setShowSuccess(true);

      navigate('/');
      
      setTimeout(() => {
        setShowSuccess(false);
      }, 3000);
    } catch (error) {
      console.error('Lỗi đăng xuất:', error);
    }
  };

  return (
    <>
      <div className="bg-user-menu">
        <button
          type="button"
          className="bg-user-trigger"
          onClick={() => setIsOpen((current) => !current)}
          aria-label="Menu tài khoản"
          aria-expanded={isOpen}
        >
          <UserRound size={20} />
          <ChevronDown size={13} />
        </button>

        {isOpen && (
          <div className="bg-user-dropdown">
            {isAuthenticated ? (
              <>
                <div className="bg-user-info">
                  <strong>{user?.fullName || 'Tài khoản của tôi'}</strong>
                  <span>{user?.email}</span>
                </div>

                <Link to="/account" onClick={() => setIsOpen(false)}>
                  Thông tin tài khoản
                </Link>

                <Link to="/account/orders" onClick={() => setIsOpen(false)}>
                  Đơn hàng của tôi
                </Link>

                <button type="button" onClick={handleLogout}>
                  Đăng xuất
                </button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setIsOpen(false)}>
                  Đăng nhập
                </Link>

                <Link to="/register" onClick={() => setIsOpen(false)}>
                  Đăng ký
                </Link>
              </>
            )}
          </div>
        )}
      </div>

      {showSuccess && (
        <div className="bg-logout-toast">
          <div className="bg-toast-icon">
            <CheckCircle2 size={25} />
          </div>

          <div className="bg-toast-content">
            <strong>Đăng xuất thành công!</strong>
            <span>Hẹn gặp lại bạn tại Bloom & Glow.</span>
          </div>

          <button
            className="bg-toast-close"
            onClick={() => setShowSuccess(false)}
            aria-label="Đóng thông báo"
          >
            <X size={18} />
          </button>
        </div>
      )}
    </>
  );
}

export default UserMenu;
