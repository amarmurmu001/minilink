import mongoose, { Schema, model, models, Document, Types } from 'mongoose';

export interface ILink extends Document {
  title: string;
  url: string;
  icon?: string;
  type: 'social' | 'spotify' | 'custom';
  order: number;
  isActive: boolean;
  user: Types.ObjectId;
  clicks: number;
  createdAt: Date;
  updatedAt: Date;
}

const linkSchema = new Schema<ILink>(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [100, 'Title must be less than 100 characters'],
    },
    url: {
      type: String,
      required: [true, 'URL is required'],
      trim: true,
    },
    icon: String,
    type: {
      type: String,
      enum: ['social', 'spotify', 'custom'],
      default: 'custom',
    },
    order: {
      type: Number,
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    clicks: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

// Create compound index for user and order
linkSchema.index({ user: 1, order: 1 });

// Use existing model or create new one (for Next.js hot reloading)
export const Link = (mongoose.models && mongoose.models.Link) || mongoose.model<ILink>('Link', linkSchema);