import { Injectable } from "@nestjs/common";
import { SvnRepoService } from "src/svn/svn-repo.service";
import { Cron, CronExpression } from '@nestjs/schedule';
import { join } from 'path';
import { JiraService } from "src/jira/jira.service";
import * as utils from 'src/common/utils';
import * as path from 'path';
import { PushNotificationService } from "src/push-notification/push-notification.service";
import * as notifications from 'src/common/notifications.json';
@Injectable()
export class DatabaseScriptsCleanupCron {
  constructor(private readonly svnRepoService: SvnRepoService, private readonly jiraService: JiraService, private readonly pushNotificationService: PushNotificationService) { }
  // Runs every minute at 0 seconds
  @Cron('*/1 * * * *')
  async cleanupDatabaseScripts() {
    const currentBasePath = process.cwd();
    const cloneDir = path.join(currentBasePath, process.env.SVN_CHECKOUT_DIR!);
    const isDir = utils.isDir(cloneDir);
    const isSvnRepo = utils.isSvnRepo(cloneDir);
    if (!isDir || !isSvnRepo) {
      if (!isDir) {
        const isDirCreated = utils.createDir(cloneDir);
        if (!isDirCreated) {
          console.error('Failed to create directory:', cloneDir);
          return;
        }
        console.log('Directory created:', cloneDir);
      } else {
        console.log('Directory exists but is not an SVN repository, removing...');
        const isDirRemoved = utils.removeDir(cloneDir);
        if (!isDirRemoved) {
          console.error('Failed to remove directory:', cloneDir);
          return;
        }
        const isDirCreated = utils.createDir(cloneDir);
        if (!isDirCreated) {
          console.error('Failed to create directory:', cloneDir);
          return;
        }
        console.log('Directory removed and recreated:', cloneDir);
      }
      console.log(`checking out SQL Directory from SVN repository to ${cloneDir}`);
      const checkoutResult = await this.svnRepoService.checkoutSvnRepo(process.env.SVN_REPOSITORY_URL!, cloneDir);

    } else {
      console.log('Directory exists and is an SVN repository, updating...');
      //const updateResult = await this.svnRepoService.updateSvnRepo(cloneDir);
      //console.log('SVN repository updated:', updateResult);
    }
      const allStatuses = await this.jiraService.getAllJiraTicketStatuses();
      console.log(`Total Jira ticket statuses available: ${allStatuses.length}`);
      const extractedTickets = await this.jiraService.extractJiraTicketsFromSqlFile(process.env.SVN_UPGRADE_FILE!);
      console.log(`${extractedTickets.length} Jira tickets extracted from ${process.env.SVN_UPGRADE_FILE!}.`);
      const jiraTickets = await this.jiraService.getJiraTicketStatus(extractedTickets);
      console.log(` Jira asked for status updates on ${jiraTickets.length} Jira tickets.`);
      const releasedTickets = this.filterTicketsByStatus(jiraTickets, 'Released');
      console.log(` ${releasedTickets.length} Jira tickets are in 'Released' status.`);
      const ticketsByAssignee = this.groupTicketsByAssignee(releasedTickets);
      for (const assignee in ticketsByAssignee) {
        console.log(`Assignee: ${assignee} - ${ticketsByAssignee[assignee].length} tickets`);
        //await this.pushNotificationService.sendPushNotification(`Jira tickets for ${assignee}`, `Reminder:\nThe following tickets are already merged into staging. Please remove their DB scripts from the upgrade and rollback files and commit the cleanup:\n ${ticketsByAssignee[assignee].map((ticket: any,i: number) => `${i+1}. ${ticket.key}: ${ticket.summary}`).join('\n')}`);
        const table = utils.generateTicketTable(ticketsByAssignee[assignee]);
        const message = `${notifications.ticketStatusNotifications.TESTING_FAILED.message}<br><br>${table}`;
        const title = notifications.ticketStatusNotifications.TESTING_FAILED.title;
        await utils.sendEmail('cccabdalla@gmail.com', title, message);
        //utils.writeDataToExcelFile(ticketsByAssignee[assignee], `${assignee}`, `${process.env.EXCEL_OUTPUT_DIR}/${assignee}`);
        // ticketsByAssignee[assignee].forEach((ticket: any) => {
        //   console.log(`  - ${ticket.key}: ${ticket.summary}`);
        // });
      }

    return null;
  }
  filterTicketsByStatus(tickets: any[], status: string): any[] {
    return tickets.filter(ticket => ticket.status === status);
  }
  groupTicketsByAssignee(tickets: any[]): Record<string, any[]> {
    return tickets.reduce((groups, ticket) => {
      const assignee = ticket.assignee || 'Unassigned';
      if (!groups[assignee]) {
        groups[assignee] = [];
      }
      groups[assignee].push(ticket);
      return groups;
    }, {});
  }
}