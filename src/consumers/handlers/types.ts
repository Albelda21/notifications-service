import type { ConsumeMessage } from 'amqplib';

export interface ConsumerWorker<TPayload = unknown> {
  readonly bindingName: string;

  handle(payload: TPayload, msg?: ConsumeMessage): Promise<void> | void;
}
