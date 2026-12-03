import { INestApplication, Logger } from '@nestjs/common';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { Test, TestingModule } from '@nestjs/testing';
import { connect } from 'mqtt';
import { TelemetryController } from '../src/telemetry.controller';

type AcceptedReading = { deviceId: string };

const mqttUrl = process.env.MQTT_URL ?? 'mqtt://localhost:1883';

describe('MQTT ingestion (requires EMQX)', () => {
  let app: INestApplication;
  let logSpy: jest.SpyInstance;
  let accepted: Promise<AcceptedReading>;

  beforeAll(async () => {
    accepted = new Promise<AcceptedReading>((resolve) => {
      logSpy = jest
        .spyOn(Logger.prototype, 'log')
        .mockImplementation(
          (message: unknown, ...optionalParams: unknown[]) => {
            if (message === 'Telemetry accepted') {
              resolve(optionalParams[0] as AcceptedReading);
            }
          },
        );
    });

    const moduleRef: TestingModule = await Test.createTestingModule({
      controllers: [TelemetryController],
    }).compile();

    app = moduleRef.createNestApplication();
    app.connectMicroservice<MicroserviceOptions>({
      transport: Transport.MQTT,
      options: { url: mqttUrl, subscribeOptions: { qos: 1 } },
    });
    await app.startAllMicroservices();
    await app.init();
  });

  afterAll(async () => {
    await app?.close();
    logSpy?.mockRestore();
  });

  it('logs a published reading with its device ID', async () => {
    const client = connect(mqttUrl);
    await new Promise<void>((resolve, reject) => {
      client.once('connect', () => resolve());
      client.once('error', reject);
    });
    await new Promise((resolve) => setTimeout(resolve, 200));

    client.publish(
      'devices/device-smoke/telemetry',
      JSON.stringify({
        ts: new Date().toISOString(),
        temperature: 21.5,
        humidity: 55,
      }),
      { qos: 1 },
    );

    const reading = await accepted;
    expect(reading.deviceId).toBe('device-smoke');
    client.end();
  }, 20000);
});
