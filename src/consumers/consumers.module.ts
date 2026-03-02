import { Logger, Module } from '@nestjs/common';
import { ConsumersEngine } from './consumers.engine';
import { CONSUMERS_TOKEN } from './index';
import { HANDLER_CLASSES } from './handlers';
import type { ConsumerWorker } from './handlers/types';
import { HandlersModule } from '../jobs/jobs/jobs.module';

@Module({
  imports: [HandlersModule],
  providers: [
    ...HANDLER_CLASSES,
    ConsumersEngine,
    Logger,
    {
      provide: CONSUMERS_TOKEN,
      inject: [...HANDLER_CLASSES],
      useFactory: (...instances: ConsumerWorker[]) => instances,
    },
  ],
})
export class ConsumersModule {}
