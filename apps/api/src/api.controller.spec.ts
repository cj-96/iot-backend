import { beforeEach, describe, expect, it } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { ApiController } from './api.controller';
import { ApiService } from './api.service';

describe('ApiController', () => {
  let apiController: ApiController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [ApiController],
      providers: [ApiService],
    }).compile();

    apiController = app.get<ApiController>(ApiController);
  });

  describe('health', () => {
    it('should report the service is up', () => {
      const result = apiController.health();

      expect(result.status).toBe('ok');
      expect(result.service).toBe('api');
      expect(typeof result.uptime).toBe('number');
    });
  });
});
