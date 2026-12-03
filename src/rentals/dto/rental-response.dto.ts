import { ApiProperty } from '@nestjs/swagger';
import { Prisma } from '@prisma/client';

type RentalWithOwner = Prisma.RentalGetPayload<{
  include: { owner: { select: { id: true; name: true } } };
}>;

export class RentalOwnerDto {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 'Jean Dupont' })
  name: string;
}

export class RentalResponseDto {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 'Appartement Paris' })
  name: string;

  @ApiProperty({ example: 50 })
  surface: number;

  @ApiProperty({ example: 1200 })
  price: number;

  @ApiProperty({
    type: String,
    nullable: true,
    example: 'http://localhost:3001/uploads/photo.jpg',
  })
  picture: string | null;

  @ApiProperty({ example: 'Bel appartement au coeur de Paris' })
  description: string;

  @ApiProperty({ type: RentalOwnerDto })
  owner: RentalOwnerDto;

  @ApiProperty({ type: Date, nullable: true })
  created_at: Date | null;

  @ApiProperty({ type: Date, nullable: true })
  updated_at: Date | null;

  static from(rental: RentalWithOwner): RentalResponseDto {
    return {
      id: rental.id,
      name: rental.name,
      surface: Number(rental.surface),
      price: Number(rental.price),
      picture: rental.picture,
      description: rental.description,
      owner: rental.owner,
      created_at: rental.created_at,
      updated_at: rental.updated_at,
    };
  }
}

export class RentalsListResponseDto {
  @ApiProperty({ type: [RentalResponseDto] })
  rentals: RentalResponseDto[];
}