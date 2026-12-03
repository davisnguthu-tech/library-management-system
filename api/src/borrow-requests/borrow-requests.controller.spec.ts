import { Test, TestingModule } from '@nestjs/testing';
import { BorrowRequestsController } from './borrow-requests.controller';
import { BorrowRequestsService } from './borrow-requests.service';

describe('BorrowRequestsController', () => {
  let controller: BorrowRequestsController;

  const mockBorrowRequestsService = {
    create: jest.fn(),
    updateStatus: jest.fn(),
    findAll: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BorrowRequestsController],
      providers: [
        {
          provide: BorrowRequestsService,
          useValue: mockBorrowRequestsService,
        },
      ],
    }).compile();

    controller = module.get<BorrowRequestsController>(
      BorrowRequestsController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});