import mongoose, { Schema, model, models, Document } from 'mongoose';
import bcrypt from 'bcryptjs';

export interface IUser extends Document {
  email: string;
  password: string;
  username: string;
  name: string;
  bio?: string;
  profilePicture?: string;
  theme?: 'soft-pastel' | 'dark-mode' | 'neon-vibe' | 'minimal-white';
  analytics: {
    visits: number;
    lastVisited?: Date;
  };
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

const userSchema = new Schema<IUser>(
  {
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters'],
    },
    username: {
      type: String,
      required: [true, 'Username is required'],
      unique: true,
      trim: true,
      lowercase: true,
      minlength: [3, 'Username must be at least 3 characters'],
      maxlength: [30, 'Username must be less than 30 characters'],
    },
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    bio: {
      type: String,
      maxlength: [500, 'Bio must be less than 500 characters'],
    },
    profilePicture: String,
    theme: {
      type: String,
      enum: ['soft-pastel', 'dark-mode', 'neon-vibe', 'minimal-white'],
      default: 'minimal-white',
    },
    analytics: {
      visits: { type: Number, default: 0 },
      lastVisited: Date,
    },
  },
  { timestamps: true }
);

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();

  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error: any) {
    next(error);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function (candidatePassword: string): Promise<boolean> {
  try {
    return await bcrypt.compare(candidatePassword, this.password);
  } catch (error) {
    throw error;
  }
};

// Use existing model or create new one (for Next.js hot reloading)
export const User = (mongoose.models && mongoose.models.User) || mongoose.model<IUser>('User', userSchema);