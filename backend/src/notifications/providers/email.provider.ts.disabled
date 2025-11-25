import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class EmailProvider {
    private transporter: nodemailer.Transporter;

    constructor(private configService: ConfigService) {
        const provider = this.configService.get<string>('EMAIL_PROVIDER', 'smtp');

        if (provider === 'smtp') {
            this.transporter = nodemailer.createTransporter({
                host: this.configService.get<string>('SMTP_HOST'),
                port: this.configService.get<number>('SMTP_PORT', 587),
                secure: this.configService.get<boolean>('SMTP_SECURE', false),
                auth: {
                    user: this.configService.get<string>('SMTP_USER'),
                    pass: this.configService.get<string>('SMTP_PASS'),
                },
            });
        }
    }

    async sendEmail(to: string, subject: string, body: string) {
        const from = `${this.configService.get<string>('EMAIL_FROM_NAME')} <${this.configService.get<string>('EMAIL_FROM')}>`;

        await this.transporter.sendMail({
            from,
            to,
            subject,
            html: body,
        });

        return { success: true };
    }
}
