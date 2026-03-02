import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { lastValueFrom } from 'rxjs';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class RequestService {
  constructor(
    private readonly http: HttpService,
    private readonly logger: Logger,
    private readonly configService: ConfigService,
  ) {}

  async sendWebhookRequest(): Promise<void> {
    const url = this.configService.get<string>('PUSH_SERVICE_URL');
    const token = this.configService.get<string>('PUSH_SERVICE_TOKEN');
    const requestUrl = `${url}/${token}`;

    try {
      await lastValueFrom(this.http.get(requestUrl, { timeout: 5000 }));

      this.logger.log(`Webhook request sent to ${url}`);
    } catch (error: unknown) {
      this.logger.error(`Webhook request failed`);
      throw error;
    }
  }
}
