import { describe, expect, it, jest } from '@jest/globals';
import { INestApplication } from '@nestjs/common';
import { Transport } from '@nestjs/microservices';
import { configureIngestorApp } from './ingestor-app';

describe('configureIngestorApp', () => {
  it('enables graceful shutdown and wires MQTT with inherited config', () => {
    const app = {
      enableShutdownHooks: jest.fn(),
      useGlobalPipes: jest.fn(),
      useGlobalFilters: jest.fn(),
      connectMicroservice: jest.fn(),
    };

    configureIngestorApp(
      app as unknown as INestApplication,
      'mqtt://broker:1883',
    );

    expect(app.enableShutdownHooks).toHaveBeenCalled();
    expect(app.useGlobalPipes).toHaveBeenCalled();
    expect(app.useGlobalFilters).toHaveBeenCalled();
    expect(app.connectMicroservice).toHaveBeenCalledTimes(1);

    const [microserviceOptions, hybridOptions] = app.connectMicroservice.mock
      .calls[0] as [
      { transport: Transport; options: { url: string } },
      { inheritAppConfig: boolean },
    ];
    expect(microserviceOptions.transport).toBe(Transport.MQTT);
    expect(microserviceOptions.options).toEqual(
      expect.objectContaining({ url: 'mqtt://broker:1883' }),
    );
    expect(hybridOptions).toEqual({ inheritAppConfig: true });
  });
});
