import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageCircle, X, Send, Sparkles, ShoppingBag } from 'lucide-react';
import { aiAssistantService } from '../../services/ai-assistant.service';
import type { ChatMessage } from '../../types/ai.types';

interface SuggestedProductItem {
  id: number;
  name: string;
  slug: string;
  price: string | number;
  imageUrl?: string;
}

type WidgetMessage = ChatMessage & {
  suggestedProducts?: SuggestedProductItem[];
};

export default function AIChatWidget() {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<WidgetMessage[]>([
    {
      role: 'assistant',
      content: 'Xin chào! Mình là trợ lý AI của Bloom & Glow. Bạn đang tìm món quà nào?',
    },
  ]);

  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const sendMessage = async () => {
    const content = message.trim();

    if (!content || loading) return;

    setMessages((prev) => [
      ...prev,
      { role: 'user', content },
    ]);

    setMessage('');
    setLoading(true);

    try {
      const result: any = await aiAssistantService.sendMessage({
        message: content,
      });

      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: result.reply,
          suggestedProducts: Array.isArray(result.suggestedProducts)
            ? result.suggestedProducts
            : [],
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: 'Hiện tại chưa thể kết nối trợ lý AI. Vui lòng thử lại.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenProduct = (slug: string) => {
    setIsOpen(false);
    navigate(`/products/${slug}`);
  };

  return (
    <div className="ai-chat-container">
      {/* Nút mở chatbot */}
      <button
        className="ai-chat-toggle"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? 'Đóng chatbot' : 'Mở chatbot'}
      >
        {isOpen ? <X size={25} /> : <MessageCircle size={25} />}
      </button>

      {/* Cửa sổ chatbot */}
      {isOpen && (
        <div className="ai-chat-window">
          <div className="ai-chat-header">
            <div className="ai-chat-header-info">
              <span className="ai-chat-avatar">
                <Sparkles size={20} />
              </span>

              <div>
                <h3>Bloom & Glow AI</h3>
                <p>Trợ lý tư vấn quà tặng</p>
              </div>
            </div>

            <button
              className="ai-chat-close"
              onClick={() => setIsOpen(false)}
              aria-label="Đóng chatbot"
            >
              <X size={20} />
            </button>
          </div>

          <div className="ai-chat-messages">
            {messages.map((item, index) => (
              <div
                key={index}
                className={`chat-message ${item.role}`}
              >
                <div>{item.content}</div>

                {item.role === 'assistant' &&
                  item.suggestedProducts &&
                  item.suggestedProducts.length > 0 && (
                    <div
                      style={{
                        marginTop: '10px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '8px',
                      }}
                    >
                      {item.suggestedProducts.map((product) => (
                        <div
                          key={product.id}
                          onClick={() => handleOpenProduct(product.slug)}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            padding: '8px',
                            borderRadius: '10px',
                            backgroundColor: '#ffffff',
                            border: '1px solid #e7ddd8',
                            cursor: 'pointer',
                          }}
                        >
                          {product.imageUrl && (
                            <img
                              src={product.imageUrl}
                              alt={product.name}
                              style={{
                                width: '46px',
                                height: '46px',
                                borderRadius: '8px',
                                objectFit: 'cover',
                                flexShrink: 0,
                              }}
                            />
                          )}

                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div
                              style={{
                                fontSize: '12.5px',
                                fontWeight: 600,
                                color: '#2f241f',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                              }}
                            >
                              {product.name}
                            </div>
                            <div
                              style={{
                                fontSize: '12px',
                                fontWeight: 700,
                                color: '#8c533e',
                                marginTop: '2px',
                              }}
                            >
                              {Number(product.price).toLocaleString('vi-VN')}đ
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenProduct(product.slug);
                            }}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              padding: '6px 9px',
                              borderRadius: '8px',
                              border: 'none',
                              backgroundColor: '#8c533e',
                              color: '#ffffff',
                              fontSize: '11.5px',
                              fontWeight: 600,
                              cursor: 'pointer',
                              flexShrink: 0,
                            }}
                          >
                            <ShoppingBag size={13} />
                            Mua
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
              </div>
            ))}

            {loading && (
              <div className="chat-message assistant">
                AI đang trả lời...
              </div>
            )}
          </div>

          <form
            className="ai-chat-form"
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage();
            }}
          >
            <input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Bạn muốn tìm món quà nào?"
              disabled={loading}
            />

            <button
              type="submit"
              disabled={loading || !message.trim()}
              aria-label="Gửi tin nhắn"
            >
              <Send size={19} />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}