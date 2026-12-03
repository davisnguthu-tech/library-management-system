import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { BookingStatus } from '@prisma/client';

@Injectable()
export class BookingsService {
  constructor(private prisma: PrismaService) {}

  // Retrieve all study spaces
  async findAllSpaces() {
    return this.prisma.space.findMany({
      orderBy: {
        name: 'asc',
      },
    });
  }

  // Create a new booking with conflict checking
  async create(userId: number, dto: CreateBookingDto) {
    const space = await this.prisma.space.findUnique({
      where: { id: dto.spaceId },
    });

    if (!space) {
      throw new NotFoundException('Space not found');
    }

    const startTime = new Date(
      `${dto.date}T${dto.startTime}:00`,
    );

    const endTime = new Date(
      `${dto.date}T${dto.endTime}:00`,
    );

    if (endTime <= startTime) {
      throw new BadRequestException(
        'End time must be later than start time',
      );
    }

    const date = new Date(`${dto.date}T00:00:00`);

    const conflict = await this.prisma.booking.findFirst({
      where: {
        spaceId: dto.spaceId,
        date,
        status: {
          not: BookingStatus.CANCELLED,
        },
        startTime: { lt: endTime },
        endTime: { gt: startTime },
      },
    });

    if (conflict) {
      throw new ConflictException(
        'This space is already booked for that time',
      );
    }

    return this.prisma.booking.create({
      data: {
        userId,
        spaceId: dto.spaceId,
        date,
        startTime,
        endTime,
      },
    });
  }
}