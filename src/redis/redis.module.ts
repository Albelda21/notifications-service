import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import IORedis from 'ioredis';
import { REDIS_CONNECTION } from './constants';
import { RedisConfig } from '../config/redis.config';

@Module({
  imports: [ConfigModule],
  providers: [
    {
      provide: REDIS_CONNECTION,
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const cfg = config.getOrThrow<RedisConfig>('redis');

        return new IORedis({
          host: cfg.host,
          port: cfg.port,
          password: cfg.password,
          db: cfg.db,
          maxRetriesPerRequest: null,
          enableReadyCheck: true,
        });
      },
    },
  ],
  exports: [REDIS_CONNECTION],
})
export class RedisModule {}
