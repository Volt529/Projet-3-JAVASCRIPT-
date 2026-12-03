import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateRentalDto } from './dto/create-rental.dto';
import { RentalResponseDto } from './dto/rental-response.dto';
import { UpdateRentalDto } from './dto/update-rental.dto';

const withOwner = { owner: { select: { id: true, name: true } } };

@Injectable()
export class RentalsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(): Promise<{ rentals: RentalResponseDto[] }> {
    const rentals = await this.prisma.rental.findMany({
      include: withOwner,
      orderBy: { created_at: 'desc' },
    });
    return { rentals: rentals.map((rental) => RentalResponseDto.from(rental)) };
  }

  async findOne(id: number): Promise<RentalResponseDto> {
    const rental = await this.prisma.rental.findUnique({
      where: { id },
      include: withOwner,
    });
    if (!rental) {
      throw new NotFoundException('Rental not found');
    }
    return RentalResponseDto.from(rental);
  }

  async create(dto: CreateRentalDto, ownerId: number, pictureUrl: string) {
    await this.prisma.rental.create({
      data: { ...dto, picture: pictureUrl, owner_id: ownerId },
    });
    return { message: 'Rental created!' };
  }

  async update(
    id: number,
    userId: number,
    dto: UpdateRentalDto,
    pictureUrl?: string,
  ) {
    const rental = await this.prisma.rental.findUnique({ where: { id } });
    if (!rental) {
      throw new NotFoundException('Rental not found');
    }
    if (rental.owner_id !== userId) {
      throw new ForbiddenException('Forbidden');
    }
    await this.prisma.rental.update({
      where: { id },
      data: { ...dto, ...(pictureUrl ? { picture: pictureUrl } : {}) },
    });
    return { message: 'Rental updated!' };
  }
}