import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { IngestorModule } from './ingestor.module';

async function bootstrap() {
  const app = await NestFactory.create(IngestorModule);
  const config = app.get(ConfigService);

  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.MQTT,
    options: {
      url: config.getOrThrow<string>('MQTT_URL'),
      subscribeOptions: { qos: 1 },
    },
  });

  await app.startAllMicroservices();
  await app.listen(Number(config.get('INGESTOR_PORT')) || 3001);
}
void bootstrap();
