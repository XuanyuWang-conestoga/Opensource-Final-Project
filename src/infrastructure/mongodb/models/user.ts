import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
  userName: string;
  userPassword: string;
  role: 'user' | 'superuser';
  createdAt: Date;
}

const UserSchema: Schema = new Schema({
  userName: { type: String, required: true, unique: true },
  userPassword: { type: String, required: true },
  role: { type: String, enum: ['user', 'superuser'], default: 'user' },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model<IUser>('User', UserSchema);