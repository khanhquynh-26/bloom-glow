
import {
  RefreshCw,
  PackageCheck,
  Camera,
  Clock,
  Wallet,
  Headset,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import './ReturnPolicyPage.css';

const policies = [
  {
    icon: PackageCheck,
    number: '01',
    title: 'Điều kiện đổi trả',
    content: [
      'Sản phẩm bị hư hỏng trong quá trình vận chuyển.',
      'Sản phẩm nhận được không đúng với đơn hàng đã xác nhận.',
      'Sản phẩm có lỗi từ phía Bloom & Glow.',
      'Sản phẩm cần còn đầy đủ thông tin đơn hàng để đối chiếu.',
      'Các yêu cầu đổi trả sẽ được xem xét dựa trên tình trạng thực tế của sản phẩm.',
    ],
  },
  {
    icon: Clock,
    number: '02',
    title: 'Thời gian tiếp nhận',
    content: [
      'Khách hàng vui lòng kiểm tra sản phẩm ngay khi nhận hàng.',
      'Nếu phát hiện vấn đề, hãy liên hệ Bloom & Glow trong vòng 24 giờ kể từ khi nhận sản phẩm.',
      'Yêu cầu gửi sau thời gian trên sẽ được xem xét tùy theo từng trường hợp.',
      'Thời gian xử lý cụ thể sẽ được thông báo sau khi tiếp nhận yêu cầu.',
    ],
  },
  {
    icon: Camera,
    number: '03',
    title: 'Thông tin cần cung cấp',
    content: [
      'Mã đơn hàng hoặc thông tin người đặt hàng.',
      'Hình ảnh sản phẩm nhận được và tình trạng cần phản ánh.',
      'Mô tả cụ thể vấn đề gặp phải.',
      'Thông tin liên hệ để Bloom & Glow phản hồi và hướng dẫn xử lý.',
    ],
  },
  {
    icon: RefreshCw,
    number: '04',
    title: 'Quy trình đổi trả',
    content: [
      'Bước 1: Khách hàng liên hệ Bloom & Glow và cung cấp thông tin đơn hàng.',
      'Bước 2: Chúng tôi tiếp nhận và kiểm tra thông tin, hình ảnh liên quan.',
      'Bước 3: Bloom & Glow phản hồi phương án xử lý phù hợp.',
      'Bước 4: Khách hàng thực hiện đổi sản phẩm hoặc các bước tiếp theo theo hướng dẫn.',
    ],
  },
  {
    icon: Wallet,
    number: '05',
    title: 'Chính sách hoàn tiền',
    content: [
      'Hoàn tiền được xem xét khi đơn hàng đáp ứng điều kiện hoàn tiền.',
      'Phương thức và thời gian hoàn tiền sẽ được trao đổi cụ thể với khách hàng.',
      'Thời gian tiền về tài khoản có thể phụ thuộc vào ngân hàng hoặc đơn vị thanh toán.',
      'Bloom & Glow sẽ thông báo khi quá trình xử lý hoàn tiền được thực hiện.',
    ],
  },
  {
    icon: Headset,
    number: '06',
    title: 'Trường hợp không áp dụng',
    content: [
      'Sản phẩm đã qua sử dụng hoặc bị hư hỏng do lỗi bảo quản, sử dụng từ phía khách hàng.',
      'Sản phẩm không còn nguyên trạng do tác động bên ngoài sau khi nhận hàng.',
      'Sản phẩm được thiết kế hoặc chuẩn bị theo yêu cầu riêng, trừ trường hợp có lỗi từ phía Bloom & Glow.',
      'Các trường hợp khác sẽ được xem xét cụ thể theo tình trạng đơn hàng.',
    ],
  },
];

function ReturnPolicyPage() {
  return (
    <main className="return-policy-page">
      <section className="return-policy-hero">
        <span className="return-policy-eyebrow">
          BLOOM & GLOW · CUSTOMER CARE
        </span>

        <h1>Chính sách đổi trả & hoàn tiền</h1>

        <p>
          Sự hài lòng của bạn luôn là điều Bloom & Glow quan tâm.
          Chúng tôi mong muốn mọi đơn hàng đều được trao gửi
          trong tình trạng chỉn chu nhất.
        </p>

        <div className="return-policy-divider">
          <span />
          <RefreshCw size={19} />
          <span />
        </div>
      </section>

      <section className="return-policy-container">
        <div className="return-policy-intro">
          <h2>An tâm trong từng đơn hàng</h2>
          <p>
            Nếu sản phẩm gặp vấn đề sau khi nhận hàng, bạn có thể
            tham khảo chính sách dưới đây để biết cách gửi yêu cầu
            đổi trả hoặc hoàn tiền.
          </p>
        </div>

        <div className="return-policy-notice">
          <div className="return-policy-notice-icon">
            <Clock size={22} />
          </div>
          <div>
            <h3>Lưu ý khi nhận hàng</h3>
            <p>
              Đặc biệt với hoa tươi và các sản phẩm quà tặng,
              bạn nên kiểm tra sản phẩm ngay khi nhận và lưu lại
              hình ảnh nếu phát hiện vấn đề.
            </p>
          </div>
        </div>

        <div className="return-policy-list">
          {policies.map((policy) => {
            const Icon = policy.icon;

            return (
              <article className="return-policy-card" key={policy.number}>
                <div className="return-policy-card-heading">
                  <div className="return-policy-icon">
                    <Icon size={23} strokeWidth={1.6} />
                  </div>

                  <div>
                    <span className="return-policy-number">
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

        <section className="return-policy-contact">
          <div className="return-policy-contact-icon">
            <Headset size={27} />
          </div>

          <div>
            <h2>Chúng tôi luôn sẵn sàng hỗ trợ</h2>
            <p>
              Có vấn đề với đơn hàng? Hãy liên hệ để Bloom & Glow
              cùng bạn tìm ra phương án phù hợp.
            </p>
            <Link to="/contact" className="return-policy-contact-link">
              Liên hệ với chúng tôi →
            </Link>
          </div>
        </section>

        <div className="return-policy-back">
          <Link to="/">← Quay về trang chủ</Link>
        </div>
      </section>
    </main>
  );
}

export default ReturnPolicyPage;
