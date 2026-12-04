import { Controller, Logger } from '@nestjs/common';
import { Ctx, EventPattern, MqttContext, Payload } from '@nestjs/microservices';
import { MQTT_TOPICS, deviceIdFromTelemetryTopic } from '@app/common/constants';
import { TelemetryDto } from '@app/common/dto/telemetry.dto';

@Controller()
export class TelemetryController {
  private readonly logger = new Logger(TelemetryController.name);

  @EventPattern(MQTT_TOPICS.TELEMETRY_PATTERN)
  handleTelemetry(
    @Payload() telemetry: TelemetryDto,
    @Ctx() context: MqttContext,
  ): void {
    const topic = context.getTopic();
    const deviceId = deviceIdFromTelemetryTopic(topic);

    if (!deviceId) {
      this.logger.warn('Telemetry rejected', {
        topic,
        reason: 'Missing device ID in topic',
      });
      return;
    }

    this.logger.log('Telemetry accepted', {
      deviceId,
      ts: telemetry.ts,
      temperature: telemetry.temperature,
      humidity: telemetry.humidity,
    });
  }
}
