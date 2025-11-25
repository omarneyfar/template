import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class SmsProvider {
    constructor(private configService: ConfigService) { }

    async sendSms(to: string, message: string) {
        // Placeholder for SMS provider (Twilio, etc.)
        // TODO: Implement actual SMS sending
        console.log(`[SMS] Sending to ${to}: ${message}`);

        return { success: true };
    }
}
