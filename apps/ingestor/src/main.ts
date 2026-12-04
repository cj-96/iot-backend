import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { IngestorModule } from './ingestor.module';
import { configureIngestorApp } from './ingestor-app';
import { JsonLogger } from './json-logger';

async function bootstrap() {
  const app = await NestFactory.create(IngestorModule, {
    logger: new JsonLogger(),
  });
  const config = app.get(ConfigService);

  configureIngestorApp(app, config.getOrThrow<string>('MQTT_URL'));

  await app.startAllMicroservices();
  await app.listen(Number(config.get('INGESTOR_PORT')) || 3001);
}
void bootstrap();
