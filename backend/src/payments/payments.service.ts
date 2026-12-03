import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  Payment,
  PaymentStatus,
  PaymentMethod,
} from './entities/payment.entity';
import { Order } from '../orders/entities/order.entity';
import { CreatePaymentsDto } from './dto/create-payments.dto';
import { UpdatePaymentsDto } from './dto/update-payments.dto';

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(Payment)
    private readonly paymentRepo: Repository<Payment>,

    @InjectRepository(Order)
    private readonly orderRepo: Repository<Order>,
  ) {}

  // Tạo thanh toán QR từ đơn hàng
  async createBankTransfer(orderId: number) {
    const order = await this.orderRepo.findOne({
      where: { id: orderId },
    });

    if (!order) {
      throw new NotFoundException('Không tìm thấy đơn hàng');
    }

    let payment = await this.paymentRepo.findOne({
      where: { orderId },
    });

    if (payment?.status === PaymentStatus.COMPLETED) {
      throw new BadRequestException('Đơn hàng đã thanh toán');
    }

    if (!payment) {
      payment = this.paymentRepo.create({
        orderId: order.id,
        paymentMethod: PaymentMethod.BANK_TRANSFER,
        amount: order.totalAmount,
        status: PaymentStatus.PENDING,
      });

      payment = await this.paymentRepo.save(payment);
    }

    const bankId = (process.env.BANK_ID || 'MB').trim().toUpperCase();
    const accountNo = process.env.BANK_ACCOUNT_NO?.trim();
    const accountName = process.env.BANK_ACCOUNT_NAME?.trim();

    if (!accountNo || !accountName) {
      throw new BadRequestException(
        'Chưa cấu hình tài khoản ngân hàng trong file .env',
      );
    }

    const amount = Math.max(0, Math.round(Number(order.totalAmount) || 0));
    const transferContent = order.orderCode || `ORD${order.id}`;

    const params = new URLSearchParams({
      amount: String(amount),
      addInfo: transferContent,
      accountName,
    });

    const qrUrl = `https://img.vietqr.io/image/${bankId}-${accountNo}-qr_only.png?${params.toString()}`;

    return {
      message: 'Tạo mã QR thanh toán thành công',
      orderCode: transferContent,
      amount,
      paymentStatus: payment.status,
      paymentMethod: payment.paymentMethod,
      qrUrl,
      bankInfo: {
        bankId,
        accountNo,
        accountName,
      },
    };
  }

  // Tạo thanh toán thông thường
  async create(dto: CreatePaymentsDto): Promise<Payment> {
    const existing = await this.paymentRepo.findOne({
      where: { orderId: dto.orderId },
    });

    if (existing) {
      throw new BadRequestException(
        `Đơn hàng #${dto.orderId} đã có thông tin thanh toán rồi`,
      );
    }

    const payment = this.paymentRepo.create({
      orderId: dto.orderId,
      paymentMethod: dto.paymentMethod,
      amount: dto.amount,
      transactionId: dto.transactionId,
      status: PaymentStatus.PENDING,
    });

    return this.paymentRepo.save(payment);
  }

  async findAll(): Promise<Payment[]> {
    return this.paymentRepo.find({
      order: { createdAt: 'DESC' },
    });
  }

  async findByOrder(orderId: number): Promise<Payment> {
    const payment = await this.paymentRepo.findOne({
      where: { orderId },
    });

    if (!payment) {
      throw new NotFoundException(
        `Không tìm thấy thanh toán của đơn hàng #${orderId}`,
      );
    }

    return payment;
  }

  async update(
    id: number,
    dto: UpdatePaymentsDto,
  ): Promise<Payment> {
    const payment = await this.paymentRepo.findOne({
      where: { id },
    });

    if (!payment) {
      throw new NotFoundException(
        `Không tìm thấy giao dịch #${id}`,
      );
    }

    if (dto.status) {
      payment.status = dto.status;

      if (
        dto.status === PaymentStatus.COMPLETED &&
        !payment.paidAt
      ) {
        payment.paidAt = new Date();
      }
    }

    if (dto.transactionId !== undefined) {
      payment.transactionId = dto.transactionId;
    }

    return this.paymentRepo.save(payment);
  }
}