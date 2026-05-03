import { Module } from '@nestjs/common';
import { PushNotificationService } from './push-notification.service';

@Module({
  providers: [PushNotificationService], // your own service that uses nestjs-svn,
  exports: [PushNotificationService], // export so any module can inject PushNotificationService
})
export class PushNotificationModule {}
