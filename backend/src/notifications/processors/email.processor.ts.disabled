import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { EmailProvider } from '../providers/email.provider';
import { SmsProvider } from '../providers/sms.provider';

@Processor('notifications')
export class EmailProcessor extends WorkerHost {
    constructor(
        private emailProvider: EmailProvider,
        private smsProvider: SmsProvider,
    ) {
        super();
    }

    async process(job: Job) {
        switch (job.name) {
            case 'send-email':
                await this.emailProvider.sendEmail(
                    job.data.to,
                    job.data.subject,
                    job.data.body,
                );
                break;

            case 'send-sms':
                await this.smsProvider.sendSms(job.data.to, job.data.message);
                break;

            default:
                console.log(`Unknown job type: ${job.name}`);
        }
    }
}
