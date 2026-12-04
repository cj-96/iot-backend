import { Injectable, LoggerService, LogLevel } from '@nestjs/common';

const ALL_LEVELS: LogLevel[] = [
  'verbose',
  'debug',
  'log',
  'warn',
  'error',
  'fatal',
];

function isFields(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

@Injectable()
export class JsonLogger implements LoggerService {
  private levels: LogLevel[] = ALL_LEVELS;

  log(message: unknown, ...optionalParams: unknown[]): void {
    this.write('log', message, optionalParams);
  }

  error(message: unknown, ...optionalParams: unknown[]): void {
    this.write('error', message, optionalParams);
  }

  warn(message: unknown, ...optionalParams: unknown[]): void {
    this.write('warn', message, optionalParams);
  }

  debug(message: unknown, ...optionalParams: unknown[]): void {
    this.write('debug', message, optionalParams);
  }

  verbose(message: unknown, ...optionalParams: unknown[]): void {
    this.write('verbose', message, optionalParams);
  }

  fatal(message: unknown, ...optionalParams: unknown[]): void {
    this.write('fatal', message, optionalParams);
  }

  setLogLevels(levels: LogLevel[]): void {
    this.levels = levels;
  }

  private write(
    level: LogLevel,
    message: unknown,
    optionalParams: unknown[],
  ): void {
    if (!this.levels.includes(level)) {
      return;
    }

    const last = optionalParams.at(-1);
    const hasContext = typeof last === 'string';
    const context = hasContext ? last : undefined;
    const rest = hasContext ? optionalParams.slice(0, -1) : optionalParams;
    const fields = rest.find(isFields);
    const text =
      typeof message === 'string' ? message : JSON.stringify(message);

    process.stdout.write(
      `${JSON.stringify({
        level,
        timestamp: new Date().toISOString(),
        ...(context ? { context } : {}),
        message: text,
        ...fields,
      })}\n`,
    );
  }
}
