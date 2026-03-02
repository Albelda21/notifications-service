import { NestFactory } from '@nestjs/core';
import { ProcessorModule } from './jobs/processors/processor.module';

async function bootstrap() {
  await NestFactory.createApplicationContext(ProcessorModule, {});
}
bootstrap();
