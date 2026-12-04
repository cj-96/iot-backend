import { beforeEach, describe, expect, it } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { IngestorController } from './ingestor.controller';
import { IngestorService } from './ingestor.service';

describe('IngestorController', () => {
  let ingestorController: IngestorController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [IngestorController],
      providers: [IngestorService],
    }).compile();

    ingestorController = app.get<IngestorController>(IngestorController);
  });

  describe('health', () => {
    it('should report the service is up', () => {
      const result = ingestorController.health();

      expect(result.status).toBe('ok');
      expect(result.service).toBe('ingestor');
      expect(typeof result.uptime).toBe('number');
    });
  });
});
