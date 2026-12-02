export const KAFKA_TOPICS = {
  RAW: 'telemetry.raw',
  DLQ: 'telemetry.dlq',
} as const;

export const MQTT_TOPICS = {
  TELEMETRY_PATTERN: 'devices/+/telemetry',
} as const;

export function deviceTelemetryTopic(deviceId: string): string {
  return `devices/${deviceId}/telemetry`;
}
