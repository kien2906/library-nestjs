import { Test, TestingModule } from '@nestjs/testing';
import { BorrowBookDetailsController } from './borrow-book-details.controller.js';
import { BorrowBookDetailsService } from './borrow-book-details.service.js';

describe('BorrowBookDetailsController', () => {
  let controller: BorrowBookDetailsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BorrowBookDetailsController],
      providers: [BorrowBookDetailsService],
    }).compile();

    controller = module.get<BorrowBookDetailsController>(BorrowBookDetailsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
