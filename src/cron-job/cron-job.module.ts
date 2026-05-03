import { SvnModule } from "src/svn/svn-repo.module";
import { DatabaseScriptsCleanupCron } from "./db-scripts-cleanup.cron.";
import { Module } from "@nestjs/common";
import { ScheduleModule } from "@nestjs/schedule";
import { JiraModule } from "src/jira/jira.module";
import { PushNotificationModule } from "src/push-notification/push-notification.module";

@Module({
  imports: [SvnModule,ScheduleModule.forRoot(),JiraModule,PushNotificationModule],
  providers: [DatabaseScriptsCleanupCron],
})
export class CronJobModule {}