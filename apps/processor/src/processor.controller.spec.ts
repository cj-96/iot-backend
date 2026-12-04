import { beforeEach, describe, expect, it } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { ProcessorController } from './processor.controller';
import { ProcessorService } from './processor.service';

describe('ProcessorController', () => {
  let processorController: ProcessorController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [ProcessorController],
      providers: [ProcessorService],
    }).compile();

    processorController = app.get<ProcessorController>(ProcessorController);
  });

  describe('health', () => {
    it('should report the service is up', () => {
      const result = processorController.health();

      expect(result.status).toBe('ok');
      expect(result.service).toBe('processor');
      expect(typeof result.uptime).toBe('number');
    });
  });
});
