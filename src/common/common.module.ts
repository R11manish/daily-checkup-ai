import { Module } from '@nestjs/common';
import { SessionAuthGuard } from './guards/session-auth.guard';

@Module({
  providers: [SessionAuthGuard],
  exports: [SessionAuthGuard],
})
export class CommonModule {}
