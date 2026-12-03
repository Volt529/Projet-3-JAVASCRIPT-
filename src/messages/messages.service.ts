import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMessageDto } from './dto/create-message.dto';

@Injectable()
export class MessagesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateMessageDto) {
    const rental = await this.prisma.rental.findUnique({
      where: { id: dto.rental_id },
    });
    if (!rental) {
      throw new NotFoundException('Rental not found');
    }
    const user = await this.prisma.user.findUnique({
      where: { id: dto.user_id },
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    await this.prisma.message.create({
      data: {
        rental_id: dto.rental_id,
        user_id: dto.user_id,
        message: dto.message,
      },
    });
    return { message: 'Message sent!' };
  }
}