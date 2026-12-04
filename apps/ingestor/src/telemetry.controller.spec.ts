import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  jest,
} from '@jest/globals';
import { Logger } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { MqttContext } from '@nestjs/microservices';
import { deviceTelemetryTopic } from '@app/common/constants';
import { TelemetryDto } from '@app/common/dto/telemetry.dto';
import { TelemetryController } from './telemetry.controller';

const validTelemetry = Object.assign(new TelemetryDto(), {
  ts: '2026-12-02T10:15:30.000Z',
  temperature: 23.4,
  humidity: 55.2,
});

function contextFor(topic: string): MqttContext {
  return {
    getTopic: jest.fn().mockReturnValue(topic),
  } as unknown as MqttContext;
}

describe('TelemetryController', () => {
  let controller: TelemetryController;
  let log: jest.SpiedFunction<typeof Logger.prototype.log>;
  let warn: jest.SpiedFunction<typeof Logger.prototype.warn>;

  beforeEach(async () => {
    log = jest
      .spyOn(Logger.prototype, 'log')
      .mockImplementation(() => undefined);
    warn = jest
      .spyOn(Logger.prototype, 'warn')
      .mockImplementation(() => undefined);

    const module: TestingModule = await Test.createTestingModule({
      controllers: [TelemetryController],
    }).compile();

    controller = module.get(TelemetryController);
    log.mockClear();
    warn.mockClear();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('logs a valid reading with the device ID from the topic', () => {
    controller.handleTelemetry(
      validTelemetry,
      contextFor(deviceTelemetryTopic('device-001')),
    );

    expect(warn).not.toHaveBeenCalled();
    expect(log).toHaveBeenCalledWith('Telemetry accepted', {
      deviceId: 'device-001',
      ts: validTelemetry.ts,
      temperature: validTelemetry.temperature,
      humidity: validTelemetry.humidity,
    });
  });

  it('rejects a reading whose topic has no device ID', () => {
    controller.handleTelemetry(validTelemetry, contextFor('devices/telemetry'));

    expect(log).not.toHaveBeenCalled();
    expect(warn).toHaveBeenCalledWith('Telemetry rejected', {
      topic: 'devices/telemetry',
      reason: 'Missing device ID in topic',
    });
  });
});
