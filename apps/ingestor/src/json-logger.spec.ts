import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  jest,
} from '@jest/globals';
import { JsonLogger } from './json-logger';

describe('JsonLogger', () => {
  let write: jest.SpiedFunction<typeof process.stdout.write>;

  beforeEach(() => {
    write = jest.spyOn(process.stdout, 'write').mockImplementation(() => true);
  });

  afterEach(() => {
    write.mockRestore();
  });

  function emittedLine(): Record<string, unknown> {
    return JSON.parse(write.mock.calls[0][0] as string) as Record<
      string,
      unknown
    >;
  }

  it('emits accepted telemetry fields as one JSON object', () => {
    new JsonLogger().log(
      'Telemetry accepted',
      {
        deviceId: 'device-001',
        ts: '2026-12-02T10:15:30.000Z',
        temperature: 23.4,
        humidity: 55.2,
      },
      'TelemetryController',
    );

    expect(emittedLine()).toEqual(
      expect.objectContaining({
        level: 'log',
        context: 'TelemetryController',
        message: 'Telemetry accepted',
        deviceId: 'device-001',
        ts: '2026-12-02T10:15:30.000Z',
        temperature: 23.4,
        humidity: 55.2,
      }),
    );
  });

  it('emits the rejection topic and reason as fields', () => {
    new JsonLogger().warn(
      'Telemetry rejected',
      { topic: 'devices/device-001/telemetry', reason: 'Missing device ID' },
      'TelemetryValidationFilter',
    );

    expect(emittedLine()).toEqual(
      expect.objectContaining({
        level: 'warn',
        message: 'Telemetry rejected',
        topic: 'devices/device-001/telemetry',
        reason: 'Missing device ID',
      }),
    );
  });

  it('omits log levels that are disabled', () => {
    const logger = new JsonLogger();
    logger.setLogLevels(['error']);

    logger.log('Telemetry accepted', { deviceId: 'device-001' });

    expect(write).not.toHaveBeenCalled();
  });
});
