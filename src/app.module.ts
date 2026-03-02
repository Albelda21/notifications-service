import { Module } from '@nestjs/common';
import { ConsumersModule } from './consumers/consumers.module';
import { ConfigModule } from '@nestjs/config';
import rabbitConfig from './config/rabbit.config';
import redisConfig from './config/redis.config';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [rabbitConfig, redisConfig],
    }),
    ConsumersModule,
  ],
})
export class AppModule {}
