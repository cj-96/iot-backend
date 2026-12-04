import { INestApplication } from '@nestjs/common';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { TelemetryValidationFilter } from './telemetry-validation.filter';
import { createTelemetryValidationPipe } from './telemetry-validation';

export function configureIngestorApp(
  app: INestApplication,
  mqttUrl: string,
): void {
  app.enableShutdownHooks();
  app.useGlobalPipes(createTelemetryValidationPipe());
  app.useGlobalFilters(new TelemetryValidationFilter());
  app.connectMicroservice<MicroserviceOptions>(
    {
      transport: Transport.MQTT,
      options: {
        url: mqttUrl,
        subscribeOptions: { qos: 1 },
      },
    },
    { inheritAppConfig: true },
  );
}
