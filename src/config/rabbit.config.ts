import { registerAs } from '@nestjs/config';

export type ExchangeType = 'direct' | 'topic' | 'fanout' | 'headers';

export interface RabbitConsumerBindingConfig {
  name: string;
  queue: string;
  routingKey: string;
}

export interface RabbitConnectionConfig {
  host: string;
  port: number;
  login: string;
  password: string;
  heartbeat: number;
  vhost: string;
}

export interface RabbitConsumerConfig {
  connection: RabbitConnectionConfig;
  exchange: {
    name: string;
    type: ExchangeType;
    durable: boolean;
    autoDelete: boolean;
  };
  bindings: RabbitConsumerBindingConfig[];
}

export default registerAs(
  'rabbit',
  (): RabbitConsumerConfig => ({
    connection: {
      host: process.env.RABBIT_HOST ?? 'localhost',
      port: Number(process.env.RABBIT_PORT ?? 5672),
      login: process.env.RABBIT_USER ?? 'app',
      password: process.env.RABBIT_PASSWORD ?? 'app',
      heartbeat: Number(process.env.RABBIT_HEARTBEAT ?? 60),
      vhost: process.env.RABBIT_VHOST ?? 'integration',
    },
    exchange: {
      name: process.env.RABBIT_EXCHANGE ?? 'users',
      type: (process.env.RABBIT_EXCHANGE_TYPE as ExchangeType) ?? 'topic',
      durable: (process.env.RABBIT_EXCHANGE_DURABLE ?? 'true') === 'true',
      autoDelete:
        (process.env.RABBIT_EXCHANGE_AUTODELETE ?? 'false') === 'true',
    },
    bindings: JSON.parse(
      process.env.RABBIT_BINDINGS!,
    ) as RabbitConsumerBindingConfig[],
  }),
);
