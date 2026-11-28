import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { IngestorModule } from './ingestor.module';

async function bootstrap() {
  const app = await NestFactory.create(IngestorModule);
  const config = app.get(ConfigService);
  await app.listen(Number(config.get('INGESTOR_PORT')) || 3001);
}
bootstrap();
