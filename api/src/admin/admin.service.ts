import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { BorrowStatus, BookingStatus } from '@prisma/client';
import { calculateFine } from '../borrow-requests/fine-calculator';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  async findAllBorrowRequests() {
    return this.prisma.borrowRequest.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        book: true,
      },
      orderBy: {
        requestDate: 'desc',
      },
    });
  }

  async updateBorrowRequestStatus(
    id: number,
    status: BorrowStatus,
  ) {
    const request = await this.prisma.borrowRequest.findUnique({
      where: { id },
    });

    if (!request) {
      throw new NotFoundException('Borrow request not found');
    }

    const returnDate = new Date();
    let fineAmount = request.fineAmount;

    if (status === BorrowStatus.RETURNED && request.dueDate) {
      fineAmount = calculateFine(
        request.dueDate,
        returnDate,
      );
    }

    return this.prisma.borrowRequest.update({
      where: { id },
      data: {
        status,
        ...(status === BorrowStatus.BORROWED && !request.dueDate
          ? {
              dueDate: new Date(
                Date.now() + 14 * 24 * 60 * 60 * 1000,
              ),
            }
          : {}),
        ...(status === BorrowStatus.RETURNED
          ? {
              returnDate,
              fineAmount,
            }
          : {}),
      },
    });
  }

  async findAllBookings() {
    return this.prisma.booking.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        space: true,
      },
      orderBy: {
        date: 'asc',
      },
    });
  }

  async updateBookingStatus(
    id: number,
    status: BookingStatus,
  ) {
    const booking = await this.prisma.booking.findUnique({
      where: { id },
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    if (status === BookingStatus.CONFIRMED) {
      const conflict = await this.prisma.booking.findFirst({
        where: {
          id: { not: id },
          spaceId: booking.spaceId,
          date: booking.date,
          status: {
            not: BookingStatus.CANCELLED,
          },
          startTime: { lt: booking.endTime },
          endTime: { gt: booking.startTime },
        },
      });

      if (conflict) {
        throw new ConflictException(
          'This space already has an overlapping active booking',
        );
      }
    }

    return this.prisma.booking.update({
      where: { id },
      data: { status },
    });
  }
}