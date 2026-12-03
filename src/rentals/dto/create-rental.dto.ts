import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNotEmpty, IsNumber, IsString, Min } from 'class-validator';

export class CreateRentalDto {
  @ApiProperty({ example: 'Appartement Paris' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 50, description: 'Surface en m²' })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  surface: number;

  @ApiProperty({ example: 1200, description: 'Prix par mois en euros' })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  price: number;

  @ApiProperty({ example: 'Bel appartement au coeur de Paris' })
  @IsString()
  @IsNotEmpty()
  description: string;
}