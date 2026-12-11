import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
} from '@nestjs/common';
import { ActivityLogsService } from './activity-logs.service';
import { ActivityLog } from './schemas/activity-log.schema';

@Controller('activity-logs')
export class ActivityLogsController {
  constructor(private readonly activityLogsService: ActivityLogsService) {}

  @Post()
  create(
    @Body()
    body: {
      userId: number;
      action: string;
      level?: string;
      metadata?: Record<string, any>;
    },
  ) {
    return this.activityLogsService.create(body);
  }

  @Get('stats')
  getStats(@Query('level') level?: string) {
    return this.activityLogsService.getStatsByAction(level);
  }

  @Get()
  findAll() {
    return this.activityLogsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.activityLogsService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() body: Partial<ActivityLog>) {
    return this.activityLogsService.update(id, body);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.activityLogsService.remove(id);
  }
}
