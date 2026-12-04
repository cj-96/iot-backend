import { ValidationPipe } from '@nestjs/common';

export function createTelemetryValidationPipe(): ValidationPipe {
  return new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  });
}
