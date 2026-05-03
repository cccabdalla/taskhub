import { Module } from '@nestjs/common';
import { SvnModule as NestSvnModule } from 'nestjs-svn';
import { SvnRepoService } from './svn-repo.service'; // your own service

@Module({
  imports: [
    // configure nestjs-svn internally
    NestSvnModule.forRootAsync({
      useFactory: () => ({
        repositoryUrl: process.env.SVN_BASE_URL,
        trustServerCert: true,
      }),
    }),
  ],
  providers: [SvnRepoService], // your own service that uses nestjs-svn,
  exports: [SvnRepoService], // export so any module can inject SvnRepoService
})
export class SvnModule {}