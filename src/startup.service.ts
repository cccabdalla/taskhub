import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { writeToFile } from './common/utils';
import { JiraService } from './jira/jira.service';

@Injectable()
export class StartupService implements OnApplicationBootstrap {
  constructor( private readonly jiraService: JiraService) {}

  async onApplicationBootstrap(): Promise<void> {
    console.log('Application has started');

    await this.runStartupTask();
  }

  private async runStartupTask(): Promise<void> {
    console.log('Running startup operation...');
    const notifications = await this.jiraService.getAllJiraTicketStatuses();
    // Example task
    //await new Promise(resolve => setTimeout(resolve, 2000));
    writeToFile('logs.json', JSON.stringify(notifications));
    console.log('Startup operation finished');
  }

}