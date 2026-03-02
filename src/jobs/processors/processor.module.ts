import { Logger, Module } from '@nestjs/common';
import { DelayedPushProcessor } from './delayed-push.processor';
import { RedisModule } from '../../redis/redis.module';
import { ConfigModule } from '@nestjs/config';
import { RequestServiceModule } from '../../services/request/request.service.module';
import redisConfig from '../../config/redis.config';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, load: [redisConfig] }),
    RedisModule,
    RequestServiceModule,
  ],
  providers: [DelayedPushProcessor, Logger],
})
export class ProcessorModule {}
