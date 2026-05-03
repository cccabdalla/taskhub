import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as readline from 'readline';
import axios from 'axios';
@Injectable()
export class JiraService {
  private baseUrl: string;
  private authHeader: string;
  constructor(private configService: ConfigService) {
    this.baseUrl = this.configService.get<string>('JIRA_BASE_URL')!;

    const email = this.configService.get<string>('JIRA_EMAIL');
    const token = this.configService.get<string>('JIRA_API_TOKEN');

    const base64 = Buffer.from(`${email}:${token}`).toString('base64');
    this.authHeader = `Basic ${base64}`;
  }
  getJiraTicket(key: string): string {
    const svnPassword = this.configService.get<string>('SVN_PASSWORD');
    return `Hello! Your SVN password is: ${svnPassword}`;
  }

  async extractJiraTicketsFromSqlFile(filePath: string): Promise<string[]> {
    try {
      if (!fs.existsSync(filePath) || !fs.lstatSync(filePath).isFile()) {
        return [];
      }

      const issueKeys: string[] = [];
      const issueKeyPattern = /TDEV-\d+/;

      const fileStream = fs.createReadStream(filePath, 'utf-8');

      const rl = readline.createInterface({
        input: fileStream,
        crlfDelay: Infinity,
      });

      for await (const line of rl) {
        const match = line.match(issueKeyPattern);
        if (match) {
          issueKeys.push(match[0]);
        }
      }

      return [...new Set(issueKeys)];
    } catch (err) {
      return [];
    }
  }

  async getJiraTicketStatus(
    issueKeys: string[],
  ): Promise<any[]> {
    if (!Array.isArray(issueKeys) || issueKeys.length === 0) {
      return [];
    }

    const requests = issueKeys.map(async (issueKey) => {
      try {
        const response = await axios.get(
          `${process.env.JIRA_BASE_URL}/rest/api/3/issue/${issueKey}`,
          {
            headers: {
              Authorization: `Basic ${Buffer.from(
                `${process.env.JIRA_USERNAME}:${process.env.JIRA_AUTH_TOKEN}`,
              ).toString('base64')}`,
            },
          },
        );

        const data = response.data;

        return {
          key: data.key,
          summary: data.fields?.summary,
          status: data.fields?.status?.name,
          assignee: data.fields?.assignee?.displayName ?? 'Unassigned',
        };
      } catch (error: any) {
        return {
          key: issueKey,
          error: error.message,
        };
      }
    });

    return Promise.all(requests);
  };

  async getAllJiraTicketStatuses(): Promise<string[]> {
    const response = await axios.get(`${this.baseUrl}/rest/api/3/status`, {
      headers: {
        Authorization: `Basic ${Buffer.from(
          `${process.env.JIRA_USERNAME}:${process.env.JIRA_AUTH_TOKEN}`,
        ).toString('base64')}`,
      },
    });
    const statuses = response.data;
    console.log('Jira Statuses:', statuses.length);
    return statuses.map((status: any) => status.name);
  }
}
