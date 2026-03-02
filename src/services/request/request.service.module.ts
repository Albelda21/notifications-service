import { Logger, Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { RequestService } from './request.service';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), HttpModule],
  providers: [RequestService, Logger],
  exports: [RequestService],
})
export class RequestServiceModule {}
