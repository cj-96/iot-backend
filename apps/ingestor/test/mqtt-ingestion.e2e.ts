import { afterAll, beforeAll, describe, expect, it, jest } from '@jest/globals';
import { INestApplication, Logger } from '@nestjs/common';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { Test, TestingModule } from '@nestjs/testing';
import { connect } from 'mqtt';
import { deviceTelemetryTopic } from '@app/common/constants';
import { TelemetryController } from '../src/telemetry.controller';
import { TelemetryValidationFilter } from '../src/telemetry-validation.filter';
import { createTelemetryValidationPipe } from '../src/telemetry-validation';

const mqttUrl = process.env.MQTT_URL ?? 'mqtt://localhost:1883';
const DEVICE_COUNT = 100;
const PROBE_DEVICE_ID = 'device-readiness-probe';
const READY_TIMEOUT_MS = 5_000;
const ACCEPT_TIMEOUT_MS = 15_000;

const reading = JSON.stringify({
  ts: new Date().toISOString(),
  temperature: 21.5,
  humidity: 55,
});

describe('MQTT ingestion (requires EMQX)', () => {
  let app: INestApplication;
  let logSpy: jest.SpiedFunction<typeof Logger.prototype.log>;

  beforeAll(async () => {
    const moduleRef: TestingModule = await Test.createTestingModule({
      controllers: [TelemetryController],
    }).compile();

    app = moduleRef.createNestApplication();
    app.useGlobalPipes(createTelemetryValidationPipe());
    app.useGlobalFilters(new TelemetryValidationFilter());
    app.connectMicroservice<MicroserviceOptions>(
      {
        transport: Transport.MQTT,
        options: { url: mqttUrl, subscribeOptions: { qos: 1 } },
      },
      { inheritAppConfig: true },
    );
    await app.startAllMicroservices();
    await app.init();
  });

  afterAll(async () => {
    await app?.close();
    logSpy?.mockRestore();
  });

  it('accepts every valid reading from 100 devices', async () => {
    const deviceIds = Array.from(
      { length: DEVICE_COUNT },
      (_, index) => `device-${String(index + 1).padStart(3, '0')}`,
    );
    const accepted = new Set<string>();
    let probeSeen = false;
    let markAllAccepted: () => void = () => undefined;
    const allAccepted = new Promise<void>((resolve) => {
      markAllAccepted = resolve;
    });

    logSpy = jest
      .spyOn(Logger.prototype, 'log')
      .mockImplementation((message: unknown, ...optionalParams: unknown[]) => {
        if (message !== 'Telemetry accepted') {
          return;
        }
        const logged = optionalParams[0] as { deviceId?: string };
        if (logged?.deviceId === PROBE_DEVICE_ID) {
          probeSeen = true;
          return;
        }
        if (logged?.deviceId) {
          accepted.add(logged.deviceId);
          if (accepted.size === DEVICE_COUNT) {
            markAllAccepted();
          }
        }
      });

    let timer: NodeJS.Timeout | undefined;
    const timedOut = new Promise<never>((_, reject) => {
      timer = setTimeout(
        () => reject(new Error('Timed out waiting for 100 accepted readings')),
        ACCEPT_TIMEOUT_MS,
      );
    });

    const client = connect(mqttUrl);
    try {
      await new Promise<void>((resolve, reject) => {
        client.once('connect', () => resolve());
        client.once('error', reject);
      });

      const readyDeadline = Date.now() + READY_TIMEOUT_MS;
      while (!probeSeen && Date.now() < readyDeadline) {
        client.publish(deviceTelemetryTopic(PROBE_DEVICE_ID), reading, {
          qos: 1,
        });
        await new Promise((resolve) => setTimeout(resolve, 50));
      }
      if (!probeSeen) {
        throw new Error('Ingestor did not subscribe to telemetry topics');
      }

      for (const deviceId of deviceIds) {
        client.publish(deviceTelemetryTopic(deviceId), reading, { qos: 1 });
      }

      await Promise.race([allAccepted, timedOut]);

      expect(accepted.size).toBe(DEVICE_COUNT);
      for (const deviceId of deviceIds) {
        expect(accepted.has(deviceId)).toBe(true);
      }
    } finally {
      if (timer) {
        clearTimeout(timer);
      }
      client.end(true);
    }
  }, 30_000);
});
