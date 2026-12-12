import { Test, TestingModule } from '@nestjs/testing';
import { BorrowBookDetailsService } from './borrow-book-details.service.js';

describe('BorrowBookDetailsService', () => {
  let service: BorrowBookDetailsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [BorrowBookDetailsService],
    }).compile();

    service = module.get<BorrowBookDetailsService>(BorrowBookDetailsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
