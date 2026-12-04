import { describe, expect, it } from '@jest/globals';
import { ArgumentMetadata, BadRequestException } from '@nestjs/common';
import { TelemetryDto } from '@app/common/dto/telemetry.dto';
import { createTelemetryValidationPipe } from './telemetry-validation';

const metadata: ArgumentMetadata = {
  type: 'body',
  metatype: TelemetryDto,
  data: undefined,
};

const validPayload = {
  ts: '2026-12-02T10:15:30.000Z',
  temperature: 23.4,
  humidity: 55.2,
};

describe('createTelemetryValidationPipe', () => {
  it('transforms a valid payload into a TelemetryDto', async () => {
    const dto = (await createTelemetryValidationPipe().transform(
      validPayload,
      metadata,
    )) as TelemetryDto;

    expect(dto).toBeInstanceOf(TelemetryDto);
    expect(dto).toEqual(expect.objectContaining(validPayload));
  });

  it('rejects a payload that is not an object', async () => {
    await expect(
      createTelemetryValidationPipe().transform('not json', metadata),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('rejects an unknown field', async () => {
    await expect(
      createTelemetryValidationPipe().transform(
        { ...validPayload, unexpected: 1 },
        metadata,
      ),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('rejects a payload with a missing field', async () => {
    await expect(
      createTelemetryValidationPipe().transform(
        { ts: validPayload.ts, temperature: validPayload.temperature },
        metadata,
      ),
    ).rejects.toBeInstanceOf(BadRequestException);
  });
});
