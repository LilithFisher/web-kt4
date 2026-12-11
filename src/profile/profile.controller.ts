import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ActivityLogsService } from '../activity-logs/activity-logs.service';

@Controller('profile')
export class ProfileController {
  constructor(
    private readonly activityLogsService: ActivityLogsService,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  async getProfile(@Request() req) {
    // Пишем событие в MongoDB с ID пользователя из PostgreSQL
    await this.activityLogsService.create({
      userId: req.user.userId || req.user.id,
      action: 'VIEW_PROFILE',
      level: 'INFO',
      metadata: {
        email: req.user.email,
        role: req.user.role,
        userAgent: req.headers['user-agent'],
      },
    });

    return req.user;
  }
}
