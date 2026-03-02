import {
  Inject,
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import * as amqp from 'amqplib';
import type { Channel, ChannelModel, ConsumeMessage } from 'amqplib';

import type {
  RabbitConsumerConfig,
  RabbitConnectionConfig,
} from '../config/rabbit.config';
import { ConfigService } from '@nestjs/config';
import { CONSUMERS_TOKEN } from './index';
import type { ConsumerWorker } from './handlers/types';

@Injectable()
export class ConsumersEngine implements OnModuleInit, OnModuleDestroy {
  private connection!: ChannelModel;
  private channel!: Channel;
  private consumerTags: string[] = [];

  constructor(
    @Inject(CONSUMERS_TOKEN)
    private readonly consumers: ConsumerWorker[],
    private readonly logger: Logger,
    private readonly config: ConfigService,
  ) {}

  async onModuleInit() {
    const cfg = this.config.getOrThrow<RabbitConsumerConfig>('rabbit');

    const url = ConsumersEngine.buildAmqpUrl(cfg.connection);

    this.connection = await amqp.connect(url, {
      heartbeat: cfg.connection.heartbeat,
    });

    this.channel = await this.connection.createChannel();

    await this.channel.assertExchange(cfg.exchange.name, cfg.exchange.type, {
      durable: cfg.exchange.durable,
      autoDelete: cfg.exchange.autoDelete,
    });

    await this.channel.prefetch(10);

    this.logger.log(`connected exchange="${cfg.exchange.name}"`);

    for (const worker of this.consumers) {
      const binding = cfg.bindings.find((b) => b.name === worker.bindingName);

      if (!binding) {
        throw new Error(
          `Binding "${worker.bindingName}" not found. Available: ${cfg.bindings
            .map((b) => b.name)
            .join(', ')}`,
        );
      }

      await this.channel.assertQueue(binding.queue, { durable: true });
      await this.channel.bindQueue(
        binding.queue,
        cfg.exchange.name,
        binding.routingKey,
      );

      const res = await this.channel.consume(
        binding.queue,
        (msg: ConsumeMessage | null) => {
          if (!msg) return;

          void (async () => {
            try {
              const raw = msg.content.toString('utf8');
              const payload = JSON.parse(raw) as unknown;

              await worker.handle(payload, msg);

              this.channel.ack(msg);
            } catch (e) {
              const err = e as Error;
              this.logger.error(
                `worker="${worker.bindingName}" failed (reject without requeue): ${err?.message ?? e}`,
                err?.stack,
              );

              this.channel.nack(msg, false, false);
            }
          })();
        },
        { noAck: false },
      );

      this.consumerTags.push(res.consumerTag);

      this.logger.log(
        `registered worker="${worker.bindingName}" queue="${binding.queue}" key="${binding.routingKey}"`,
      );
    }
  }

  async onModuleDestroy() {
    try {
      for (const tag of this.consumerTags) {
        await this.channel?.cancel(tag);
        this.logger.log(`consumer cancelled: ${tag}`);
      }
    } catch (e) {
      const err = e as Error;
      this.logger.error(
        `failed to cancel consumers: ${err?.message ?? e}`,
        err?.stack,
      );
    }

    try {
      if (this.channel) {
        await this.channel.close();
        this.logger.log('rabbit channel closed');
      }
    } catch (e) {
      const err = e as Error;
      this.logger.error(
        `failed to close channel: ${err?.message ?? e}`,
        err?.stack,
      );
    }

    try {
      if (this.connection) {
        await this.connection.close();
        this.logger.log('rabbit connection closed');
      }
    } catch (e) {
      const err = e as Error;
      this.logger.error(
        `failed to close connection: ${err?.message ?? e}`,
        err?.stack,
      );
    }
  }

  private static buildAmqpUrl(config: RabbitConnectionConfig): string {
    const user = encodeURIComponent(config.login);
    const pass = encodeURIComponent(config.password);

    const vhost =
      config.vhost === '/' ? '' : `/${encodeURIComponent(config.vhost)}`;

    return `amqp://${user}:${pass}@${config.host}:${config.port}${vhost}`;
  }
}
