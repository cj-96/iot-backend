const REQUIRED_ENV_VARS = [
  'KAFKA_BROKERS',
  'MQTT_URL',
  'REDIS_URL',
  'MONGO_URI',
] as const;

export function validateEnv(
  env: Record<string, unknown>,
): Record<string, unknown> {
  const missing = REQUIRED_ENV_VARS.filter((name) => !env[name]);

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(', ')}`,
    );
  }

  return env;
}
