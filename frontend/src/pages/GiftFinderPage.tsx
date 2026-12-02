
import { useState } from 'react';
import {
  Sparkles,
  Gift,
  Heart,
  Flower2,
  LoaderCircle,
  WandSparkles,
} from 'lucide-react';
import api from '../services/api';
import './GiftFinderPage.css';

export default function GiftFinderPage() {
  const [recipient, setRecipient] = useState('Người yêu');
  const [occasion, setOccasion] = useState('Sinh nhật');
  const [budget, setBudget] = useState('500000');
  const [interest, setInterest] = useState('');
  const [note, setNote] = useState('');

  const [loading, setLoading] = useState(false);
  const [suggestion, setSuggestion] = useState('');
  const [error, setError] = useState('');

  const handleFindGift = async (e: React.FormEvent) => {
    e.preventDefault();

    setLoading(true);
    setError('');
    setSuggestion('');

    const prompt = `
Bạn là trợ lý tư vấn quà tặng của Bloom & Glow,
một cửa hàng chuyên hoa tươi, nến thơm và các set quà tặng.

Hãy gợi ý 3 món quà phù hợp dựa trên thông tin sau:

- Người nhận: ${recipient}
- Dịp tặng: ${occasion}
- Ngân sách: ${Number(budget).toLocaleString('vi-VN')} VNĐ
- Sở thích: ${interest || 'Chưa cung cấp'}
- Yêu cầu thêm: ${note || 'Không có'}

Ưu tiên các sản phẩm hoa tươi, nến thơm và set quà hoa kết hợp nến
của Bloom & Glow.

Với mỗi gợi ý, hãy trình bày:
1. Tên món quà.
2. Mô tả và ý nghĩa.
3. Lý do phù hợp với người nhận.
4. Giá dự kiến trong ngân sách.

Cuối cùng, hãy chọn ra một món quà phù hợp nhất.
Trả lời bằng tiếng Việt, trình bày rõ ràng và thân thiện.
`;

    try {
      const response = await api.post('/ai-assistant/chat', {
        message: prompt,
      });

      const data = response.data;

      const result =
        typeof data === 'string'
          ? data
          : data?.reply ||
            data?.message ||
            data?.response ||
            data?.answer ||
            data?.data?.reply ||
            data?.data?.message;

      setSuggestion(
        typeof result === 'string'
          ? result
          : JSON.stringify(data, null, 2),
      );
    } catch (err: any) {
      console.error('Lỗi tìm quà AI:', err);

      setError(
        err?.response?.data?.message ||
          'Không thể kết nối với trợ lý AI. Vui lòng thử lại sau.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="gift-finder-page">
 
      <section className="gift-finder-main" id="gift-finder-form">
        <div className="gift-finder-heading">
          <span>YOUR PERFECT GIFT</span>
          <h2>Hãy để Al giúp bạn nhé?</h2>
          <p>
            Chia sẻ một vài thông tin để AI tìm ra món quà phù hợp
            nhất với người bạn muốn trao yêu thương.
          </p>
        </div>

        <div className="gift-finder-layout">
          <form className="gift-finder-form" onSubmit={handleFindGift}>
            <div className="gift-form-title">
              <div className="gift-form-icon">
                <Gift size={23} />
              </div>

              <div>
                <h3>Thông tin món quà</h3>
                <p>Hãy cho chúng tôi biết một chút nhé!</p>
              </div>
            </div>

            <div className="gift-form-group">
              <label>1. Bạn muốn tặng quà cho ai?</label>

              <div className="gift-option-grid">
                {['Người yêu', 'Bạn bè', 'Mẹ', 'Bố', 'Người thân', 'Đồng nghiệp'].map(
                  (item) => (
                    <button
                      key={item}
                      type="button"
                      className={`gift-option ${
                        recipient === item ? 'selected' : ''
                      }`}
                      onClick={() => setRecipient(item)}
                    >
                      {item}
                    </button>
                  ),
                )}
              </div>
            </div>

            <div className="gift-form-group">
              <label htmlFor="gift-occasion">
                2. Dịp đặc biệt nào?
              </label>

              <select
                id="gift-occasion"
                value={occasion}
                onChange={(e) => setOccasion(e.target.value)}
              >
                <option>Sinh nhật</option>
                <option>Kỷ niệm ngày yêu nhau</option>
                <option>Tỏ tình</option>
                <option>Ngày Phụ nữ Việt Nam 20/10</option>
                <option>Ngày Quốc tế Phụ nữ 8/3</option>
                <option>Giáng sinh</option>
                <option>Lễ tốt nghiệp</option>
                <option>Chúc mừng</option>
                <option>Không có dịp đặc biệt</option>
              </select>
            </div>

            <div className="gift-form-group">
              <label htmlFor="gift-budget">
                3. Ngân sách dự kiến (VNĐ)
              </label>

              <select
                id="gift-budget"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
              >
                <option value="200000">Dưới 200.000đ</option>
                <option value="300000">200.000đ – 300.000đ</option>
                <option value="500000">300.000đ – 500.000đ</option>
                <option value="800000">500.000đ – 800.000đ</option>
                <option value="1000000">800.000đ – 1.000.000đ</option>
                <option value="1500000">Trên 1.000.000đ</option>
              </select>
            </div>

            <div className="gift-form-group">
              <label htmlFor="gift-interest">
                4. Sở thích của người nhận
              </label>

              <input
                id="gift-interest"
                type="text"
                value={interest}
                onChange={(e) => setInterest(e.target.value)}
                placeholder="Ví dụ: thích hoa hồng, thích mùi hương nhẹ..."
              />
            </div>

            <div className="gift-form-group">
              <label htmlFor="gift-note">
                5. Bạn muốn gửi gắm điều gì? (Không bắt buộc)
              </label>

              <textarea
                id="gift-note"
                rows={4}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Ví dụ: Mình muốn một món quà nhẹ nhàng, tinh tế và lãng mạn..."
              />
            </div>

            <button
              type="submit"
              className="gift-finder-submit"
              disabled={loading}
            >
              {loading ? (
                <>
                  <LoaderCircle className="gift-loading-icon" size={20} />
                  AI đang tìm món quà...
                </>
              ) : (
                <>
                  <Sparkles size={19} />
                  Tìm món quà phù hợp
                </>
              )}
            </button>
          </form>

          <aside className="gift-finder-aside">
            <div className="gift-aside-image">
              <div className="gift-aside-image-content">
                <span>A GIFT FROM THE HEART</span>
                <h3>
                  Little things
                  <br />
                  mean a lot.
                </h3>
                <p>Trao yêu thương qua từng món quà nhỏ.</p>
              </div>
            </div>

            <div className="gift-aside-note">
              <Heart size={20} />
              <div>
                <strong>Món quà ý nghĩa nhất</strong>
                <p>
                  Không nhất thiết phải đắt tiền, chỉ cần đúng với
                  người nhận và được trao đi bằng sự chân thành.
                </p>
              </div>
            </div>
          </aside>
        </div>

        {error && (
          <div className="gift-finder-error">
            {error}
          </div>
        )}

        {suggestion && (
          <section className="gift-finder-result">
            <div className="gift-result-heading">
              <div className="gift-result-icon">
                <Sparkles size={23} />
              </div>

              <div>
                <span>YOUR AI GIFT GUIDE</span>
                <h2>Gợi ý quà tặng dành cho bạn</h2>
              </div>
            </div>

            <div className="gift-result-content">
              {suggestion}
            </div>

            <button
              className="gift-finder-again"
              onClick={() => {
                setSuggestion('');
                setError('');
              }}
            >
              Tìm gợi ý khác
            </button>
          </section>
        )}
      </section>
    </main>
  );
}
