
import {
  ShoppingBag,
  CreditCard,
  ClipboardCheck,
  RefreshCw,
  PackageCheck,
  Headset,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import './PurchasePolicyPage.css';

const policies = [
  {
    icon: ShoppingBag,
    number: '01',
    title: 'Quy trình đặt hàng',
    content: [
      'Khách hàng lựa chọn sản phẩm yêu thích tại website Bloom & Glow.',
      'Thêm sản phẩm vào giỏ hàng và kiểm tra số lượng, thông tin đơn hàng.',
      'Điền đầy đủ thông tin người nhận và địa chỉ giao hàng.',
      'Kiểm tra lại đơn hàng trước khi xác nhận đặt mua.',
      'Sau khi đặt hàng thành công, Bloom & Glow sẽ tiếp nhận và xử lý đơn hàng.',
    ],
  },
  {
    icon: ClipboardCheck,
    number: '02',
    title: 'Xác nhận đơn hàng',
    content: [
      'Mỗi đơn hàng cần cung cấp đầy đủ thông tin liên hệ và giao nhận.',
      'Bloom & Glow sẽ kiểm tra tình trạng sản phẩm trước khi xác nhận đơn.',
      'Trong trường hợp sản phẩm hết hàng hoặc có thay đổi về đơn hàng, chúng tôi sẽ liên hệ khách hàng để trao đổi.',
      'Khách hàng có thể theo dõi tình trạng đơn hàng thông qua tài khoản trên website.',
    ],
  },
  {
    icon: CreditCard,
    number: '03',
    title: 'Chính sách thanh toán',
    content: [
      'Khách hàng kiểm tra tổng giá trị đơn hàng trước khi thanh toán.',
      'Các phương thức thanh toán khả dụng sẽ được hiển thị tại bước đặt hàng.',
      'Đối với thanh toán trực tuyến, khách hàng cần kiểm tra thông tin giao dịch trước khi xác nhận.',
      'Nếu phát sinh vấn đề trong quá trình thanh toán, vui lòng liên hệ Bloom & Glow để được hỗ trợ.',
    ],
  },
  {
    icon: PackageCheck,
    number: '04',
    title: 'Kiểm tra và nhận hàng',
    content: [
      'Khách hàng vui lòng kiểm tra sản phẩm và thông tin đơn hàng khi nhận.',
      'Đối với hoa tươi, nên kiểm tra tình trạng sản phẩm ngay khi nhận hàng.',
      'Nếu phát hiện sản phẩm không đúng đơn hoặc có vấn đề, vui lòng chụp ảnh và liên hệ với chúng tôi để được hỗ trợ.',
      'Thời gian giao hàng dự kiến sẽ được thông báo trong quá trình xác nhận đơn.',
    ],
  },
  {
    icon: RefreshCw,
    number: '05',
    title: 'Thay đổi và hủy đơn',
    content: [
      'Nếu muốn thay đổi thông tin nhận hàng hoặc nội dung đơn, khách hàng nên liên hệ với Bloom & Glow sớm nhất có thể.',
      'Việc thay đổi hoặc hủy đơn phụ thuộc vào tình trạng xử lý và chuẩn bị sản phẩm.',
      'Đối với hoa tươi hoặc sản phẩm đã được chuẩn bị theo yêu cầu riêng, việc hủy đơn có thể bị hạn chế.',
      'Mọi yêu cầu sẽ được xem xét và phản hồi cụ thể.',
    ],
  },
  {
    icon: Headset,
    number: '06',
    title: 'Hỗ trợ khách hàng',
    content: [
      'Bloom & Glow luôn sẵn sàng tiếp nhận câu hỏi liên quan đến sản phẩm và đơn hàng.',
      'Khách hàng có thể liên hệ qua trang Liên hệ hoặc các kênh hỗ trợ được công bố trên website.',
      'Vui lòng cung cấp mã đơn hàng để quá trình hỗ trợ được nhanh chóng hơn.',
    ],
  },
];

function PurchasePolicyPage() {
  return (
    <main className="purchase-policy-page">
      <section className="purchase-policy-hero">
        <span className="purchase-policy-eyebrow">
          BLOOM & GLOW · CUSTOMER CARE
        </span>

        <h1>Chính sách mua hàng</h1>

        <p>
          Những thông tin cần biết để hành trình mua sắm và gửi trao
          yêu thương của bạn trở nên dễ dàng hơn.
        </p>

        <div className="purchase-policy-divider">
          <span />
          <ShoppingBag size={19} />
          <span />
        </div>
      </section>

      <section className="purchase-policy-container">
        <div className="purchase-policy-intro">
          <h2>Chào mừng bạn đến với Bloom & Glow</h2>
          <p>
            Chúng tôi mong muốn mang đến trải nghiệm mua sắm thuận tiện,
            minh bạch và chỉn chu. Vui lòng đọc các chính sách dưới đây
            trước khi đặt hàng.
          </p>
        </div>

        <div className="purchase-policy-list">
          {policies.map((policy) => {
            const Icon = policy.icon;

            return (
              <article className="purchase-policy-card" key={policy.number}>
                <div className="purchase-policy-card-heading">
                  <div className="purchase-policy-icon">
                    <Icon size={23} strokeWidth={1.6} />
                  </div>

                  <div>
                    <span className="purchase-policy-number">
                      {policy.number}
                    </span>
                    <h3>{policy.title}</h3>
                  </div>
                </div>

                <ul>
                  {policy.content.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>

        <section className="purchase-policy-contact">
          <div className="purchase-policy-contact-icon">
            <Headset size={27} />
          </div>

          <div>
            <h2>Cần hỗ trợ thêm?</h2>
            <p>
              Nếu bạn có bất kỳ thắc mắc nào về đơn hàng,
              hãy liên hệ với Bloom & Glow nhé.
            </p>
            <Link to="/contact" className="purchase-policy-contact-link">
              Liên hệ với chúng tôi →
            </Link>
          </div>
        </section>

        <div className="purchase-policy-back">
          <Link to="/">← Quay về trang chủ</Link>
        </div>
      </section>
    </main>
  );
}

export default PurchasePolicyPage;
