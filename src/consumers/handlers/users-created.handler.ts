import { Injectable, Logger } from '@nestjs/common';
import { ConsumerWorker } from './types';
import { ScheduledJob } from '../../jobs/jobs/scheduled.job';
import { ConfigService } from '@nestjs/config';

export interface UsersCreatedPayload {
  id: string;
  username: string;
  createdAt: string;
}

@Injectable()
export class UsersCreatedHandler implements ConsumerWorker<UsersCreatedPayload> {
  readonly bindingName = 'users-created';

  constructor(
    private readonly scheduledJob: ScheduledJob,
    private readonly logger: Logger,
    private readonly configService: ConfigService,
  ) {}

  async handle(payload: UsersCreatedPayload) {
    const delayMs =
      Number(this.configService.getOrThrow('SCHEDULED_JOB_DELEY_MS')) || 60000;

    const data = JSON.parse(JSON.stringify(payload)) as UsersCreatedPayload;

    await this.scheduledJob.addScheduledJob(data, delayMs);
    this.logger.debug('Handled user-created event', data);
  }
}
