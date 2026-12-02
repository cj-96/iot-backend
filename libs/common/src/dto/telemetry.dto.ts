import { IsISO8601, IsNumber } from 'class-validator';

export class TelemetryDto {
  @IsISO8601()
  ts!: string;

  @IsNumber()
  temperature!: number;

  @IsNumber()
  humidity!: number;
}
