import { Module } from '@nestjs/common';
import { JiraService } from './jira.service';

@Module({
  imports: [],
  providers: [JiraService], // your own service that uses nestjs-svn,
  exports: [JiraService], // export so any module can inject JiraService
})
export class JiraModule {}