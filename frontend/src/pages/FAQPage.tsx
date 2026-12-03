
import { useState } from 'react';
import {
  ChevronDown,
  ShoppingBag,
  CreditCard,
  Truck,
  RefreshCw,
  Flower2,
  MessageCircle,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import './FAQPage.css';

const faqGroups = [
  {
    title: 'Đặt hàng',
    icon: ShoppingBag,
    questions: [
      {
        question: 'Làm thế nào để đặt hàng trên Bloom & Glow?',
        answer:
          'Bạn chỉ cần chọn sản phẩm yêu thích, thêm vào giỏ hàng, kiểm tra đơn hàng, điền thông tin người nhận và xác nhận đặt hàng.',
      },
      {
        question: 'Tôi có cần đăng ký tài khoản để mua hàng không?',
        answer:
          'Bạn nên đăng nhập tài khoản để thuận tiện theo dõi đơn hàng và quản lý lịch sử mua sắm. Các chức năng mua hàng có thể yêu cầu đăng nhập tùy theo cấu hình website.',
      },
      {
        question: 'Làm thế nào để kiểm tra đơn hàng?',
        answer:
          'Bạn có thể truy cập mục đơn hàng trong tài khoản để theo dõi trạng thái các đơn hàng đã đặt.',
      },
      {
        question: 'Tôi có thể thay đổi thông tin đơn hàng không?',
        answer:
          'Bạn nên liên hệ Bloom & Glow sớm nhất có thể nếu muốn thay đổi thông tin người nhận, địa chỉ hoặc nội dung đơn hàng. Việc thay đổi phụ thuộc vào tình trạng xử lý đơn.',
      },
    ],
  },
  {
    title: 'Thanh toán',
    icon: CreditCard,
    questions: [
      {
        question: 'Bloom & Glow hỗ trợ những phương thức thanh toán nào?',
        answer:
          'Các phương thức thanh toán khả dụng sẽ được hiển thị tại bước đặt hàng. Bạn vui lòng kiểm tra thông tin trước khi xác nhận thanh toán.',
      },
      {
        question: 'Tôi cần làm gì khi thanh toán gặp lỗi?',
        answer:
          'Bạn hãy kiểm tra lại trạng thái giao dịch và thông tin thanh toán. Nếu vẫn gặp vấn đề, hãy liên hệ Bloom & Glow và cung cấp thông tin đơn hàng để được hỗ trợ.',
      },
      {
        question: 'Tôi có được hoàn tiền khi đơn hàng bị hủy không?',
        answer:
          'Việc hoàn tiền được xem xét theo tình trạng đơn hàng và phương thức thanh toán. Bloom & Glow sẽ trao đổi cụ thể với bạn về phương án xử lý.',
      },
    ],
  },
  {
    title: 'Giao hàng',
    icon: Truck,
    questions: [
      {
        question: 'Thời gian giao hàng là bao lâu?',
        answer:
          'Thời gian giao hàng dự kiến sẽ được thông báo trong quá trình xác nhận đơn hàng và có thể thay đổi tùy theo địa chỉ nhận hàng.',
      },
      {
        question: 'Tôi có thể yêu cầu giao hàng đến địa chỉ khác không?',
        answer:
          'Bạn có thể điền địa chỉ người nhận mong muốn khi đặt hàng. Hãy kiểm tra kỹ thông tin trước khi xác nhận đơn.',
      },
      {
        question: 'Tôi nên làm gì nếu sản phẩm bị hư hỏng khi nhận?',
        answer:
          'Bạn vui lòng chụp ảnh tình trạng sản phẩm và liên hệ Bloom & Glow trong vòng 24 giờ kể từ khi nhận hàng để được tiếp nhận và hỗ trợ.',
      },
    ],
  },
  {
    title: 'Đổi trả & hoàn tiền',
    icon: RefreshCw,
    questions: [
      {
        question: 'Sản phẩm nào được hỗ trợ đổi trả?',
        answer:
          'Các trường hợp sản phẩm bị hư hỏng trong quá trình vận chuyển, giao sai sản phẩm hoặc có lỗi từ phía Bloom & Glow sẽ được tiếp nhận xem xét.',
      },
      {
        question: 'Tôi cần cung cấp thông tin gì khi yêu cầu đổi trả?',
        answer:
          'Bạn cần cung cấp mã đơn hàng, hình ảnh sản phẩm nhận được và mô tả cụ thể vấn đề gặp phải.',
      },
      {
        question: 'Bao lâu tôi nhận được tiền hoàn?',
        answer:
          'Thời gian hoàn tiền sẽ được thông báo khi yêu cầu được xác nhận. Thời gian tiền về tài khoản có thể phụ thuộc vào ngân hàng hoặc đơn vị thanh toán.',
      },
    ],
  },
  {
    title: 'Sản phẩm',
    icon: Flower2,
    questions: [
      {
        question: 'Hoa tươi có giống hoàn toàn hình ảnh trên website không?',
        answer:
          'Hoa tươi có thể có sự khác biệt nhỏ về màu sắc, hình dáng hoặc kích thước tùy theo mùa và nguồn cung. Bloom & Glow luôn hướng đến sự hài hòa và chỉn chu trong từng sản phẩm.',
      },
      {
        question: 'Làm thế nào để bảo quản hoa tươi?',
        answer:
          'Bạn nên đặt hoa ở nơi thoáng mát, tránh ánh nắng trực tiếp và thay nước bình hoa thường xuyên để giữ hoa tươi lâu hơn.',
      },
      {
        question: 'Nến thơm cần được bảo quản như thế nào?',
        answer:
          'Bạn nên bảo quản nến ở nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp và nhiệt độ cao.',
      },
    ],
  },
];

function FAQPage() {
  const [activeGroup, setActiveGroup] = useState('Tất cả');
  const [openQuestion, setOpenQuestion] = useState<string | null>(null);

  const groups = ['Tất cả', ...faqGroups.map((group) => group.title)];

  const displayedGroups =
    activeGroup === 'Tất cả'
      ? faqGroups
      : faqGroups.filter((group) => group.title === activeGroup);

  const toggleQuestion = (id: string) => {
    setOpenQuestion((current) => (current === id ? null : id));
  };

  return (
    <main className="faq-page">
      <section className="faq-hero">
        <span className="faq-eyebrow">
          BLOOM & GLOW · WE ARE HERE TO HELP
        </span>

        <h1>Câu hỏi thường gặp</h1>

        <p>
          Những thắc mắc thường gặp khi mua sắm tại Bloom & Glow.
          Hy vọng bạn sẽ tìm được câu trả lời mình cần.
        </p>

        <div className="faq-divider">
          <span />
          <MessageCircle size={19} />
          <span />
        </div>
      </section>

      <section className="faq-container">
        <div className="faq-intro">
          <h2>Chúng tôi có thể giúp gì cho bạn?</h2>
          <p>
            Chọn chủ đề bạn quan tâm để tìm hiểu thông tin nhanh chóng.
          </p>
        </div>

        <div className="faq-filter">
          {groups.map((group) => (
            <button
              key={group}
              type="button"
              className={activeGroup === group ? 'active' : ''}
              onClick={() => {
                setActiveGroup(group);
                setOpenQuestion(null);
              }}
            >
              {group}
            </button>
          ))}
        </div>

        <div className="faq-groups">
          {displayedGroups.map((group) => {
            const Icon = group.icon;

            return (
              <section className="faq-group" key={group.title}>
                <div className="faq-group-heading">
                  <div className="faq-group-icon">
                    <Icon size={21} strokeWidth={1.7} />
                  </div>
                  <h3>{group.title}</h3>
                </div>

                <div className="faq-questions">
                  {group.questions.map((item, index) => {
                    const id = `${group.title}-${index}`;
                    const isOpen = openQuestion === id;

                    return (
                      <article
                        className={`faq-item ${isOpen ? 'open' : ''}`}
                        key={id}
                      >
                        <button
                          type="button"
                          className="faq-question"
                          aria-expanded={isOpen}
                          onClick={() => toggleQuestion(id)}
                        >
                          <span>{item.question}</span>
                          <ChevronDown
                            size={19}
                            className="faq-chevron"
                          />
                        </button>

                        {isOpen && (
                          <div className="faq-answer">
                            <p>{item.answer}</p>
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>

        <section className="faq-contact">
          <div className="faq-contact-icon">
            <MessageCircle size={27} />
          </div>

          <div>
            <h2>Bạn vẫn chưa tìm được câu trả lời?</h2>
            <p>
              Đừng ngần ngại liên hệ với chúng tôi.
              Bloom & Glow luôn sẵn sàng lắng nghe bạn.
            </p>
            <Link to="/contact" className="faq-contact-link">
              Liên hệ với chúng tôi →
            </Link>
          </div>
        </section>

        <div className="faq-back">
          <Link to="/">← Quay về trang chủ</Link>
        </div>
      </section>
    </main>
  );
}

export default FAQPage;
