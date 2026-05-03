import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { SvnModule } from './svn/svn-repo.module';
import { CronJobModule } from './cron-job/cron-job.module';
import { PushNotificationService } from './push-notification/push-notification.service';
import { PushNotificationModule } from './push-notification/push-notification.module';
import { StartupService } from './startup.service';
import { JiraModule } from './jira/jira.module';

@Module({
  imports: [ConfigModule.forRoot({
    isGlobal: true,
  }), SvnModule, CronJobModule, PushNotificationModule,JiraModule],
  controllers: [AppController],
  providers: [AppService, PushNotificationService,StartupService],
})
export class AppModule { }
