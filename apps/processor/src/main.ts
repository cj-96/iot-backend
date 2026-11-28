import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { ProcessorModule } from './processor.module';

async function bootstrap() {
  const app = await NestFactory.create(ProcessorModule);
  const config = app.get(ConfigService);
  await app.listen(Number(config.get('PROCESSOR_PORT')) || 3002);
}
bootstrap();
