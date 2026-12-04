export const KAFKA_TOPICS = {
  RAW: 'telemetry.raw',
  DLQ: 'telemetry.dlq',
} as const;

export function deviceTelemetryTopic(deviceId: string): string {
  return `devices/${deviceId}/telemetry`;
}

export function deviceIdFromTelemetryTopic(topic: string): string | undefined {
  const segments = topic.split('/');
  const deviceId = segments[1];
  return segments.length === 3 &&
    segments[0] === 'devices' &&
    segments[2] === 'telemetry' &&
    deviceId
    ? deviceId
    : undefined;
}

export const MQTT_TOPICS = {
  TELEMETRY_PATTERN: deviceTelemetryTopic('+'),
} as const;
