import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsNotEmpty, IsString, Min } from 'class-validator';

export class CreateMessageDto {
  @ApiProperty({ example: 1, description: 'Identifiant de la location concernée' })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  rental_id: number;

  @ApiProperty({ example: 1, description: 'Identifiant de l’utilisateur lié au message' })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  user_id: number;

  @ApiProperty({ example: 'Bonjour, ce logement est-il encore disponible ?' })
  @IsString()
  @IsNotEmpty()
  message: string;
}