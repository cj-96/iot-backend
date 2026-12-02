import { Logger } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { MqttContext } from '@nestjs/microservices';
import { TelemetryController } from './telemetry.controller';

const validPayload = {
  ts: '2026-12-02T10:15:30.000Z',
  temperature: 23.4,
  humidity: 55.2,
};

function contextFor(topic: string): MqttContext {
  return {
    getTopic: jest.fn().mockReturnValue(topic),
  } as unknown as MqttContext;
}

describe('TelemetryController', () => {
  let controller: TelemetryController;
  let log: jest.SpyInstance;
  let warn: jest.SpyInstance;

  beforeEach(async () => {
    log = jest.spyOn(Logger.prototype, 'log').mockImplementation();
    warn = jest.spyOn(Logger.prototype, 'warn').mockImplementation();

    const module: TestingModule = await Test.createTestingModule({
      providers: [TelemetryController],
    }).compile();

    controller = module.get(TelemetryController);
    log.mockClear();
    warn.mockClear();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('logs a valid reading with the device ID from the topic', async () => {
    await controller.handleTelemetry(
      validPayload,
      contextFor('devices/device-001/telemetry'),
    );

    expect(warn).not.toHaveBeenCalled();
    expect(log).toHaveBeenCalledWith('Telemetry accepted', {
      deviceId: 'device-001',
      ...validPayload,
    });
  });

  it('drops a payload that is not a JSON object', async () => {
    await controller.handleTelemetry(
      'not json',
      contextFor('devices/device-001/telemetry'),
    );

    expect(log).not.toHaveBeenCalled();
    expect(warn).toHaveBeenCalledWith('Telemetry rejected', {
      topic: 'devices/device-001/telemetry',
      reason: 'Payload is not a JSON object',
    });
  });

  it('drops a payload with a missing field', async () => {
    await controller.handleTelemetry(
      { ts: validPayload.ts, temperature: validPayload.temperature },
      contextFor('devices/device-001/telemetry'),
    );

    expect(log).not.toHaveBeenCalled();
    expect(warn).toHaveBeenCalledWith(
      'Telemetry rejected',
      expect.objectContaining({
        topic: 'devices/device-001/telemetry',
      }),
    );
  });

  it('drops a reading whose topic has no device ID', async () => {
    await controller.handleTelemetry(
      validPayload,
      contextFor('devices/telemetry'),
    );

    expect(log).not.toHaveBeenCalled();
    expect(warn).toHaveBeenCalledWith('Telemetry rejected', {
      topic: 'devices/telemetry',
      reason: 'Missing device ID in topic',
    });
  });
});
