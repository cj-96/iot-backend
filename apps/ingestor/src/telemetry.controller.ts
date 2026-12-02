import { Controller, Logger } from '@nestjs/common';
import { Ctx, EventPattern, MqttContext, Payload } from '@nestjs/microservices';
import { plainToInstance } from 'class-transformer';
import { validate, ValidationError } from 'class-validator';
import { MQTT_TOPICS } from '@app/common/constants';
import { TelemetryDto } from '@app/common/dto/telemetry.dto';

@Controller()
export class TelemetryController {
  private readonly logger = new Logger(TelemetryController.name);

  @EventPattern(MQTT_TOPICS.TELEMETRY_PATTERN)
  async handleTelemetry(
    @Payload() payload: unknown,
    @Ctx() context: MqttContext,
  ): Promise<void> {
    const topic = context.getTopic();
    const deviceId = this.extractDeviceId(topic);

    if (!deviceId) {
      this.logger.warn('Telemetry rejected', {
        topic,
        reason: 'Missing device ID in topic',
      });
      return;
    }

    if (
      typeof payload !== 'object' ||
      payload === null ||
      Array.isArray(payload)
    ) {
      this.logger.warn('Telemetry rejected', {
        topic,
        reason: 'Payload is not a JSON object',
      });
      return;
    }

    const dto = plainToInstance(TelemetryDto, payload);
    const errors = await validate(dto, {
      whitelist: true,
      forbidNonWhitelisted: true,
    });

    if (errors.length > 0) {
      this.logger.warn('Telemetry rejected', {
        topic,
        reason: this.describe(errors),
      });
      return;
    }

    this.logger.log('Telemetry accepted', {
      deviceId,
      ts: dto.ts,
      temperature: dto.temperature,
      humidity: dto.humidity,
    });
  }

  private extractDeviceId(topic: string): string | undefined {
    const segments = topic.split('/');
    const deviceId = segments[1];
    return segments.length === 3 && segments[2] === 'telemetry' && deviceId
      ? deviceId
      : undefined;
  }

  private describe(errors: ValidationError[]): string {
    return errors
      .map((error) => Object.values(error.constraints ?? {}).join(', '))
      .filter(Boolean)
      .join('; ');
  }
}
