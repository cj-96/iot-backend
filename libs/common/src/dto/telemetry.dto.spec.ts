import { describe, expect, it } from '@jest/globals';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { TelemetryDto } from './telemetry.dto';

const validationOptions = {
  whitelist: true,
  forbidNonWhitelisted: true,
} as const;

const validPayload = {
  ts: '2026-12-02T10:15:30.000Z',
  temperature: 23.4,
  humidity: 55.2,
};

describe('TelemetryDto', () => {
  it('accepts a valid reading', async () => {
    const dto = plainToInstance(TelemetryDto, validPayload);

    await expect(validate(dto, validationOptions)).resolves.toHaveLength(0);
  });

  it('rejects a missing field', async () => {
    const dto = plainToInstance(TelemetryDto, {
      ts: validPayload.ts,
      temperature: validPayload.temperature,
    });

    await expect(validate(dto, validationOptions)).resolves.not.toHaveLength(0);
  });

  it('rejects a field with the wrong type', async () => {
    const dto = plainToInstance(TelemetryDto, {
      ...validPayload,
      temperature: '23.4',
    });

    await expect(validate(dto, validationOptions)).resolves.not.toHaveLength(0);
  });

  it('rejects an extra field', async () => {
    const dto = plainToInstance(TelemetryDto, {
      ...validPayload,
      unexpected: true,
    });

    await expect(validate(dto, validationOptions)).resolves.not.toHaveLength(0);
  });
});
