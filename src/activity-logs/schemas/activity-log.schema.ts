import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type ActivityLogDocument = HydratedDocument<ActivityLog>;

@Schema({ timestamps: true }) 
export class ActivityLog {
  @Prop({ required: true })
  userId: number; 

  @Prop({ required: true })
  action: string; 

  @Prop({ required: true, default: 'INFO' })
  level: string; 

  @Prop({ type: Object, default: {} })
  metadata: Record<string, any>;
}

export const ActivityLogSchema = SchemaFactory.createForClass(ActivityLog);
