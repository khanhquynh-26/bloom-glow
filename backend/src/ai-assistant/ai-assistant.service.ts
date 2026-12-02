import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ChatDto } from './dto/chat.dto';
import { ProductEntity } from '../products/entities/product.entity';
import { CategoryEntity } from '../categories/entities/category.entity';

export interface AssistantProduct {
  id: number;
  name: string;
  slug: string;
  description: string;
  price: string;
  stock: number;
  categoryId: number;
  imageUrl: string;
  status: 'active' | 'inactive';
}

export class ChatResponseDto {
  userId?: number;
  reply!: string;
  suggestedProducts!: AssistantProduct[];
  timestamp!: string;
}

@Injectable()
export class AiAssistantService {
  constructor(
    @InjectRepository(ProductEntity)
    private readonly productRepo: Repository<ProductEntity>,
    @InjectRepository(CategoryEntity)
    private readonly categoryRepo: Repository<CategoryEntity>,
  ) {}

  async reply(dto: ChatDto): Promise<ChatResponseDto> {
    const rawMessage = (dto.message || '').trim();
    const text = rawMessage.toLowerCase();

    const [rows, categories] = await Promise.all([
      this.productRepo.find({ where: { status: 'active' } }),
      this.categoryRepo.find(),
    ]);

    const sourceProducts: AssistantProduct[] = rows.map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      description: p.description ?? '',
      price: String(p.price),
      stock: Number(p.stock ?? 0),
      categoryId: Number(p.categoryId),
      imageUrl: p.imageUrl ?? '',
      status: p.status,
    }));

    const findCategoryIdByKeywords = (keywords: string[]) => {
      const found = categories.find((c: any) => {
        const catName = String(c.name || '').toLowerCase();
        const catSlug = String(c.slug || '').toLowerCase();
        return keywords.some((k) => catName.includes(k) || catSlug.includes(k));
      });
      return found ? Number((found as any).id) : undefined;
    };

    const setCatId = findCategoryIdByKeywords(['set', 'combo', 'quà']);
    const candleCatId = findCategoryIdByKeywords(['nến', 'nen-thom']);
    const flowerCatId = findCategoryIdByKeywords(['hoa', 'hoa-tuoi']);

    const isGiftIntent = [
      'set',
      'combo',
      'quà',
      'gift',
      'tặng',
      'hộp quà',
      'sinh nhật',
      'kỷ niệm',
    ].some((k) => text.includes(k));

    const isCandleIntent = [
      'nến',
      'thơm',
      'tinh dầu',
      'mùi',
      'hương',
      'thư giãn',
      'chill',
      'lavender',
      'vanilla',
      'jasmine',
    ].some((k) => text.includes(k));

    const isFlowerIntent = [
      'hoa',
      'bó hoa',
      'giỏ hoa',
      'lẵng hoa',
      'tươi',
      'hồng',
      'hướng dương',
      'pastel',
    ].some((k) => text.includes(k));

    let pool = sourceProducts;
    let lead =
      'Mình chọn lọc vài gợi ý nổi bật từ nhà Bloom & Glow để bạn tham khảo nhanh.';

    if (isGiftIntent) {
      if (setCatId) pool = sourceProducts.filter((p) => p.categoryId === setCatId);
      lead = text.includes('sinh nhật') || text.includes('kỷ niệm')
        ? 'Cho những dịp đặc biệt như vậy, một set quà kết hợp sẵn sẽ vừa tinh tế vừa đỡ mất công phối đồ.'
        : 'Nếu bạn đang tìm một món quà chỉn chu để gửi gắm tình cảm, các set hoa & nến dưới đây rất đáng cân nhắc.';
    } else if (isCandleIntent) {
      if (candleCatId) pool = sourceProducts.filter((p) => p.categoryId === candleCatId);
      lead =
        'Muốn không gian dịu nhẹ và dễ chịu hơn, bạn có thể thử các dòng nến thơm đang có sẵn này.';
    } else if (isFlowerIntent) {
      if (flowerCatId) pool = sourceProducts.filter((p) => p.categoryId === flowerCatId);
      lead =
        'Mỗi bó hoa tươi đều có sắc màu và vibe riêng — mình gửi bạn vài lựa chọn hợp mắt nhất.';
    }

    // Ưu tiên lọc thêm theo từ khóa cụ thể trong tên/mô tả nếu có
    const detailKeywords = [
      'hồng',
      'hướng dương',
      'pastel',
      'lavender',
      'vanilla',
      'jasmine',
      'rose',
      'romance',
      'sunshine',
      'serenity',
      'signature',
      'blush',
    ];
    const matchedKeywords = detailKeywords.filter((k) => text.includes(k));
    if (matchedKeywords.length > 0) {
      const specific = pool.filter((p) => {
        const hay = `${p.name} ${p.description} ${p.slug}`.toLowerCase();
        return matchedKeywords.some((k) => hay.includes(k));
      });
      if (specific.length > 0) {
        pool = specific;
        lead = `Mình lọc theo gu "${matchedKeywords.join(', ')}" thì thấy các mẫu này rất hợp:`;
      }
    }

    // Xử lý ngân sách dạng "250k" hoặc "300" (nếu đi kèm dưới/tầm/ngân sách hoặc số >= 50)
    const matchK = text.match(/(\d+)\s*k\b/);
    const matchPlainBudget =
      !matchK && (text.includes('dưới') || text.includes('tầm') || text.includes('ngân sách'))
        ? text.match(/\b(\d{2,4})\b/)
        : null;

    const rawBudgetNum = matchK ? Number(matchK[1]) : matchPlainBudget ? Number(matchPlainBudget[1]) : null;
    const budget = rawBudgetNum ? rawBudgetNum * 1000 : null;

    let suggestedProducts: AssistantProduct[] = [];
    let replyText = '';

    if (budget !== null) {
      const underBudget = pool.filter((p) => Number(p.price) <= budget);
      if (underBudget.length > 0) {
        suggestedProducts = underBudget.slice(0, 3);
        replyText = `${lead} Trong mức từ ${rawBudgetNum}k trở xuống có: ${suggestedProducts
          .map((p) => `${p.name} (${Number(p.price).toLocaleString('vi-VN')}đ)`)
          .join(', ')}.`;
      } else {
        // Không có mẫu nào dưới ngân sách -> sắp xếp từ giá thấp lên cao để gợi ý gần nhất
        const nearest = [...pool].sort((a, b) => Number(a.price) - Number(b.price)).slice(0, 3);
        suggestedProducts = nearest;
        if (nearest.length > 0) {
          const cheapest = Number(nearest[0].price).toLocaleString('vi-VN');
          replyText = `Hiện chưa có mẫu nào dưới ${rawBudgetNum}k — mức mềm nhất hiện có là ${cheapest}đ. Bạn tham khảo tạm các lựa chọn gần tầm giá nhất nhé: ${nearest
            .map((p) => `${p.name} (${Number(p.price).toLocaleString('vi-VN')}đ)`)
            .join(', ')}.`;
        } else {
          replyText =
            'Hiện chưa có sản phẩm phù hợp với tiêu chí này — bạn thử đổi từ khóa (như nến thơm, bó hoa, set quà) xem sao nhé.';
        }
      }
    } else {
      suggestedProducts = pool.slice(0, 3);
      replyText =
        suggestedProducts.length > 0
          ? `${lead} Gợi ý cho bạn: ${suggestedProducts
              .map((p) => `${p.name} (${Number(p.price).toLocaleString('vi-VN')}đ)`)
              .join(', ')}.`
          : 'Hiện chưa có mẫu nào khớp đúng yêu cầu này — bạn thử đổi từ khóa hoặc mở rộng ngân sách một chút nhé.';
    }

    return {
      userId: dto.userId,
      reply: replyText,
      suggestedProducts,
      timestamp: new Date().toISOString(),
    };
  }
}