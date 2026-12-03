import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Req,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiResponse,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import type { Request } from 'express';
import { MessageResponseDto } from '../common/dto/message-response.dto';
import { CreateRentalDto } from './dto/create-rental.dto';
import {
  RentalResponseDto,
  RentalsListResponseDto,
} from './dto/rental-response.dto';
import { UpdateRentalDto } from './dto/update-rental.dto';
import { buildPictureUrl, imageUploadOptions } from './image-upload.options';
import { RentalsService } from './rentals.service';

interface AuthenticatedRequest extends Request {
  user: { id: number; email: string };
}

const rentalFormProperties = {
  name: { type: 'string', example: 'Appartement Paris' },
  surface: { type: 'number', example: 50 },
  price: { type: 'number', example: 1200 },
  description: { type: 'string', example: 'Bel appartement au coeur de Paris' },
  picture: { type: 'string', format: 'binary' },
};

const createRentalBody = {
  type: 'object',
  required: ['name', 'surface', 'price', 'description', 'picture'],
  properties: rentalFormProperties,
};

const updateRentalBody = {
  type: 'object',
  properties: rentalFormProperties,
};

@ApiTags('Rentals')
@ApiBearerAuth()
@ApiUnauthorizedResponse({ description: 'Token manquant ou invalide' })
@Controller('rentals')
export class RentalsController {
  constructor(private readonly rentalsService: RentalsService) {}

  @Get()
  @ApiOperation({ summary: 'Lister toutes les locations' })
  @ApiResponse({
    status: 200,
    description: 'Liste des locations avec leur propriétaire',
    type: RentalsListResponseDto,
  })
  findAll() {
    return this.rentalsService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Récupérer une location par son identifiant' })
  @ApiResponse({
    status: 200,
    description: 'Détail de la location',
    type: RentalResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Identifiant invalide' })
  @ApiResponse({ status: 404, description: 'Location introuvable' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.rentalsService.findOne(id);
  }

  @Post()
  @UseInterceptors(FileInterceptor('picture', imageUploadOptions))
  @ApiOperation({ summary: 'Créer une location (image obligatoire)' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({ schema: createRentalBody })
  @ApiResponse({
    status: 201,
    description: 'Location créée',
    type: MessageResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Données invalides ou image manquante' })
  create(
    @Body() dto: CreateRentalDto,
    @UploadedFile() file: Express.Multer.File | undefined,
    @Req() req: AuthenticatedRequest,
  ) {
    if (!file) {
      throw new BadRequestException('Picture is required');
    }
    return this.rentalsService.create(
      dto,
      req.user.id,
      buildPictureUrl(req, file.filename),
    );
  }

  @Put(':id')
  @UseInterceptors(FileInterceptor('picture', imageUploadOptions))
  @ApiOperation({ summary: 'Modifier une location (réservé à son propriétaire)' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({ schema: updateRentalBody })
  @ApiResponse({
    status: 200,
    description: 'Location modifiée',
    type: MessageResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Données invalides' })
  @ApiResponse({ status: 403, description: 'Vous n’êtes pas le propriétaire' })
  @ApiResponse({ status: 404, description: 'Location introuvable' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateRentalDto,
    @UploadedFile() file: Express.Multer.File | undefined,
    @Req() req: AuthenticatedRequest,
  ) {
    const pictureUrl = file ? buildPictureUrl(req, file.filename) : undefined;
    return this.rentalsService.update(id, req.user.id, dto, pictureUrl);
  }
}