import { Inject, Injectable, OnModuleDestroy } from '@nestjs/common';
import { Queue } from 'bullmq';
import { DELAYED_PUSH_QUEUE, DELAYED_PUSH_QUEUE_NAME } from './constants';
import { UsersCreatedPayload } from '../../consumers/handlers/users-created.handler';

@Injectable()
export class ScheduledJob implements OnModuleDestroy {
  constructor(@Inject(DELAYED_PUSH_QUEUE) private readonly queue: Queue) {}

  async addScheduledJob(data: UsersCreatedPayload, delayMs: number) {
    await this.queue.add(DELAYED_PUSH_QUEUE_NAME, data, {
      delay: delayMs,
      jobId: data.id,
    });
  }

  async onModuleDestroy() {
    await this.queue.close();
  }
}
