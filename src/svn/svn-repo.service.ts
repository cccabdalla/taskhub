import { Injectable } from '@nestjs/common';
import { SvnService as NestSvnService } from 'nestjs-svn';
import * as path from 'path';
import * as utils from 'src/common/utils';

@Injectable()
export class SvnRepoService {
  constructor(private readonly svnService: NestSvnService) {}

    async checkoutSvnRepo(remoteUrl: string, localPath: string) {
      const result = await this.svnService.checkout(remoteUrl, localPath);
      return result;
    }

  async updateSvnRepo(localPath: string) {
    const result = await this.svnService.update(localPath);
    return result;
  }

  async getSvnRepoLogs(path:string, limit: number = 100) {
    try {
      const logs = await this.svnService.log(path, { limit: limit });
      return logs;
    } catch (e) {
        return `Error fetching SVN logs: ${e}`;
    }
  }

   checkOutOrUpdateSqlDir() {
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
  }
}
}
