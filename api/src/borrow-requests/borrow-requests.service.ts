import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { BorrowStatus } from '@prisma/client';
import { calculateFine } from './fine-calculator';

@Injectable()
export class BorrowRequestsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: number, dto: CreateBorrowRequestDto) {
    const book = await this.prisma.book.findUnique({
      where: { id: dto.bookId },
    });

    if (!book) {
      throw new NotFoundException('Book not found');
    }

    return this.prisma.borrowRequest.create({
      data: {
        userId,
        bookId: book.id,
        bookTitle: book.title,
        bookAuthor: book.author,
      },
    });
  }

  async findAll() {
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

  async updateStatus(id: number, status: BorrowStatus) {
    const request = await this.prisma.borrowRequest.findUnique({
      where: { id },
    });

    if (!request) {
      throw new NotFoundException('Borrow request not found');
    }

    if (
      status === BorrowStatus.RETURNED &&
      !request.dueDate
    ) {
      throw new BadRequestException(
        'Cannot return a book that has no due date',
      );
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
}