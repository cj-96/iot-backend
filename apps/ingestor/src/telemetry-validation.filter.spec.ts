import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  jest,
} from '@jest/globals';
import { ArgumentsHost, BadRequestException, Logger } from '@nestjs/common';
import { MqttContext } from '@nestjs/microservices';
import { deviceTelemetryTopic } from '@app/common/constants';
import { TelemetryValidationFilter } from './telemetry-validation.filter';

const topic = deviceTelemetryTopic('device-001');

function hostFor(): ArgumentsHost {
  return {
    switchToRpc: () => ({
      getContext: () => ({ getTopic: () => topic }) as unknown as MqttContext,
    }),
  } as unknown as ArgumentsHost;
}

describe('TelemetryValidationFilter', () => {
  let warn: jest.SpiedFunction<typeof Logger.prototype.warn>;

  beforeEach(() => {
    warn = jest
      .spyOn(Logger.prototype, 'warn')
      .mockImplementation(() => undefined);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('warns with the topic and the validation reason', () => {
    new TelemetryValidationFilter().catch(
      new BadRequestException(['ts must be an ISO8601 timestamp']),
      hostFor(),
    );

    expect(warn).toHaveBeenCalledWith('Telemetry rejected', {
      topic,
      reason: 'ts must be an ISO8601 timestamp',
    });
  });

  it('warns with a plain rejection reason', () => {
    new TelemetryValidationFilter().catch(
      new BadRequestException('Payload is not a JSON object'),
      hostFor(),
    );

    expect(warn).toHaveBeenCalledWith(
      'Telemetry rejected',
      expect.objectContaining({ reason: 'Payload is not a JSON object' }),
    );
  });
});
