import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ActivityLog, ActivityLogDocument } from './schemas/activity-log.schema';

@Injectable()
export class ActivityLogsService {
  constructor(
    @InjectModel(ActivityLog.name)
    private readonly activityLogModel: Model<ActivityLogDocument>,
  ) {}

  // 1 CREATE — создание новой записи в MongoDB
  async create(data: {
    userId: number;
    action: string;
    level?: string;
    metadata?: Record<string, any>;
  }): Promise<ActivityLog> {
    const createdLog = new this.activityLogModel(data);
    return createdLog.save();
  }

  // 2 READ ALL — получение всех логов (с сортировкой от новых к старым)
  async findAll(): Promise<ActivityLog[]> {
    return this.activityLogModel.find().sort({ createdAt: -1 }).exec();
  }

  // 3 READ ONE — поиск одного лога по ObjectId
  async findOne(id: string): Promise<ActivityLog> {
    const log = await this.activityLogModel.findById(id).exec();
    if (!log) {
      throw new NotFoundException(`Лог с ID ${id} не найден`);
    }
    return log;
  }

  // 4 UPDATE — обновление лога по ObjectId
  async update(
    id: string,
    updateData: Partial<ActivityLog>,
  ): Promise<ActivityLog> {
    const updatedLog = await this.activityLogModel
      .findByIdAndUpdate(id, updateData, { new: true })
      .exec();
    if (!updatedLog) {
      throw new NotFoundException(`Лог с ID ${id} не найден`);
    }
    return updatedLog;
  }

  // 5DELETE — удаление лога по ObjectId
  async remove(id: string): Promise<{ deleted: boolean; id: string }> {
    const result = await this.activityLogModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException(`Лог с ID ${id} не найден`);
    }
    return { deleted: true, id };
  }

  // 6 AGGREGATION — статистика по действиям
  async getStatsByAction(level?: string) {
    const pipeline: any[] = [];

    // Стадия 1фильтрация по уровню логирования, если передан (например, INFO или ERROR)
    if (level) {
      pipeline.push({ $match: { level } });
    }

    // Стадия 2 группировка по типу действия (action), подсчёт количества и уникальных пользователей
    pipeline.push({
      $group: {
        _id: '$action',
        totalEvents: { $sum: 1 },
        uniqueUsers: { $addToSet: '$userId' },
        lastEventAt: { $max: '$createdAt' },
      },
    });

    // Стадия 3 красивое форматирование результата и сортировка по убыванию
    pipeline.push(
      {
        $project: {
          _id: 0,
          action: '$_id',
          totalEvents: 1,
          uniqueUsersCount: { $size: '$uniqueUsers' },
          lastEventAt: 1,
        },
      },
      { $sort: { totalEvents: -1 } },
    );

    return this.activityLogModel.aggregate(pipeline).exec();
  }
}
