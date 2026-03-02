import {
  Inject,
  Injectable,
  OnModuleDestroy,
  OnModuleInit,
  Logger,
} from '@nestjs/common';
import { Worker, Job } from 'bullmq';

import { DELAYED_PUSH_QUEUE_NAME } from '../jobs/constants';
import { REDIS_CONNECTION } from '../../redis/constants';
import type { IORedisOptions } from '@nestjs/microservices/external/redis.interface';
import { RequestService } from '../../services/request/request.service';
import { UsersCreatedPayload } from '../../consumers/handlers/users-created.handler';

@Injectable()
export class DelayedPushProcessor implements OnModuleInit, OnModuleDestroy {
  private worker!: Worker;

  constructor(
    @Inject(REDIS_CONNECTION)
    private readonly redisConnection: IORedisOptions,
    private readonly logger: Logger,
    private readonly pushService: RequestService,
  ) {}

  onModuleInit() {
    this.worker = this.createWorker();
    this.registerEvents();
  }

  private createWorker(): Worker {
    return new Worker(
      DELAYED_PUSH_QUEUE_NAME,
      async (job: Job) => this.process(job),
      {
        connection: this.redisConnection,
        concurrency: 5,
      },
    );
  }

  private async process(job: Job): Promise<void> {
    this.logger.log(`[worker] processing job ${job.id} (${job.name})`);
    switch (job.name) {
      case DELAYED_PUSH_QUEUE_NAME:
        await this.delayedPushHandler(job);
        break;

      default:
        this.logger.warn(`[worker] unknown job ${job.name}`);
    }
  }

  private async delayedPushHandler(job: Job): Promise<void> {
    const data = job.data as UsersCreatedPayload;

    this.logger.log(
      `[worker] processing job ${job.id} and job data: ${JSON.stringify(data)}`,
    );

    await this.pushService.sendWebhookRequest();
  }

  private registerEvents(): void {
    this.worker.on('completed', (job) => {
      this.logger.log(`[worker] completed: ${job.id} (${job.name})`);
    });

    this.worker.on('failed', (job, err) => {
      this.logger.error(
        `[worker] failed: ${job?.id} (${job?.name}) - ${err.message}`,
      );
    });
  }

  async onModuleDestroy() {
    if (this.worker) {
      await this.worker.close();
    }
  }
}
