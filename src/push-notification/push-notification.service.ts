import { Injectable } from '@nestjs/common';
import { Pushover } from 'pushover-js'

@Injectable()
export class PushNotificationService {
    constructor() { }

    async sendPushNotification(title: string, message: string) {
        try {
            const pushover = new Pushover(process.env.PUSHOVER_USER_KEY!, process.env.PUSHOVER_API_TOKEN!);
            await pushover.send(title, message);
            console.log('Push notification sent successfully');
        } catch (error) {
            console.error('Error sending push notification:', error);
        }
    }
}