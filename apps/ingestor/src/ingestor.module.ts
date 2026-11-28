import { Module } from '@nestjs/common';
import { SharedConfigModule } from '@app/common';
import { IngestorController } from './ingestor.controller';
import { IngestorService } from './ingestor.service';

@Module({
  imports: [SharedConfigModule],
  controllers: [IngestorController],
  providers: [IngestorService],
})
export class IngestorModule {}
