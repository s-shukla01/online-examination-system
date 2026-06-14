import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { isMongoConnected } from '../db.js';
import { UserModel, type IUser } from '../models/User.js';
import { config } from '../config.js';
import { memoryStore } from '../utils/inMemoryStore.js';

export const registerUser = async (name: string, email: string, password: string): Promise<IUser> => {
  const hashedPassword = await bcrypt.hash(password, 10);

  if (isMongoConnected()) {
    const user = await UserModel.create({ name, email, password: hashedPassword });
    return user.toObject() as IUser;
  }

  const user: IUser = {
    _id: memoryStore.newId(),
    name,
    email,
    password: hashedPassword,
    createdAt: new Date(),
    updatedAt: new Date()
  };
  memoryStore.users.push(user);
  return user;
};

export const findUserByEmail = async (email: string): Promise<IUser | null> => {
  if (isMongoConnected()) {
    const user = await UserModel.findOne({ email }).lean<IUser>().exec();
    return user;
  }

  return memoryStore.users.find((user) => user.email === email) ?? null;
};

export const findUserById = async (id: string): Promise<IUser | null> => {
  if (isMongoConnected()) {
    const user = await UserModel.findById(id).lean<IUser>().exec();
    return user;
  }

  return memoryStore.users.find((user) => user._id === id) ?? null;
};

export const updateUserProfile = async (id: string, name: string): Promise<IUser | null> => {
  if (isMongoConnected()) {
    const user = await UserModel.findByIdAndUpdate(id, { name }, { new: true }).lean<IUser>().exec();
    return user;
  }

  const user = memoryStore.users.find((entry) => entry._id === id);
  if (!user) return null;
  user.name = name;
  user.updatedAt = new Date();
  return user;
};

export const signAuthToken = (user: IUser) =>
  jwt.sign(
    { userId: user._id, email: user.email },
    config.jwtSecret,
    { expiresIn: config.jwtExpiry as jwt.SignOptions['expiresIn'] }
  );
