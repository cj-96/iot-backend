import {
  ArgumentsHost,
  BadRequestException,
  Catch,
  ExceptionFilter,
  Logger,
} from '@nestjs/common';
import { MqttContext } from '@nestjs/microservices';

@Catch(BadRequestException)
export class TelemetryValidationFilter implements ExceptionFilter {
  private readonly logger = new Logger(TelemetryValidationFilter.name);

  catch(exception: BadRequestException, host: ArgumentsHost): void {
    const context = host.switchToRpc().getContext<MqttContext>();

    this.logger.warn('Telemetry rejected', {
      topic: context.getTopic(),
      reason: this.formatReason(exception),
    });
  }

  private formatReason(exception: BadRequestException): string {
    const response = exception.getResponse();
    if (typeof response === 'string') {
      return response;
    }

    const message = (response as { message?: string | string[] }).message;
    return Array.isArray(message)
      ? message.join('; ')
      : String(message ?? JSON.stringify(response));
  }
}
