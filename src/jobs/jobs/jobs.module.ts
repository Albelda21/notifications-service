import { Module } from '@nestjs/common';
import { Queue } from 'bullmq';

import { RedisModule } from '../../redis/redis.module';
import { REDIS_CONNECTION } from '../../redis/constants';
import { DELAYED_PUSH_QUEUE, DELAYED_PUSH_QUEUE_NAME } from './constants';
import { ScheduledJob } from './scheduled.job';
import { IORedisOptions } from '@nestjs/microservices/external/redis.interface';

@Module({
  imports: [RedisModule],
  providers: [
    {
      provide: DELAYED_PUSH_QUEUE,
      inject: [REDIS_CONNECTION],
      useFactory: (redisConnection: IORedisOptions): Queue => {
        return new Queue(DELAYED_PUSH_QUEUE_NAME, {
          connection: redisConnection,
          defaultJobOptions: {
            attempts: 5,
            backoff: { type: 'exponential', delay: 10_000 },
            removeOnComplete: true,
            removeOnFail: false,
          },
        });
      },
    },
    ScheduledJob,
  ],
  exports: [ScheduledJob, DELAYED_PUSH_QUEUE],
})
export class HandlersModule {}
