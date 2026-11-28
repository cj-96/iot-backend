import { Module } from '@nestjs/common';
import { SharedConfigModule } from '@app/common';
import { ApiController } from './api.controller';
import { ApiService } from './api.service';

@Module({
  imports: [SharedConfigModule],
  controllers: [ApiController],
  providers: [ApiService],
})
export class ApiModule {}
