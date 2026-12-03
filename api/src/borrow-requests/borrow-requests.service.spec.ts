import { Test, TestingModule } from '@nestjs/testing';
import { BorrowRequestsService } from './borrow-requests.service';
import { PrismaService } from '../prisma/prisma.service';

describe('BorrowRequestsService', () => {
  let service: BorrowRequestsService;

  const mockPrismaService = {};

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BorrowRequestsService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<BorrowRequestsService>(
      BorrowRequestsService,
    );
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});