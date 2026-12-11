import { Module } from '@nestjs/common';
import { ProfileController } from './profile.controller';
import { ActivityLogsModule } from '../activity-logs/activity-logs.module';

@Module({
  imports: [ActivityLogsModule],
  controllers: [ProfileController],
})
export class ProfileModule {}

