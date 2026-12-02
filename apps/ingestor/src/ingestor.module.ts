import { Module } from '@nestjs/common';
import { SharedConfigModule } from '@app/common';
import { IngestorController } from './ingestor.controller';
import { IngestorService } from './ingestor.service';
import { TelemetryController } from './telemetry.controller';

@Module({
  imports: [SharedConfigModule],
  controllers: [IngestorController, TelemetryController],
  providers: [IngestorService],
})
export class IngestorModule {}
