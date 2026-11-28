import { Module } from '@nestjs/common';
import { SharedConfigModule } from '@app/common';
import { ProcessorController } from './processor.controller';
import { ProcessorService } from './processor.service';

@Module({
  imports: [SharedConfigModule],
  controllers: [ProcessorController],
  providers: [ProcessorService],
})
export class ProcessorModule {}
