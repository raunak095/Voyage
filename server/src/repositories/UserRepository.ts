import User from '../models/User.js';

export class UserRepository {
  async findByEmail(email: string) {
    return await User.findOne({ email });
  }

  async findById(id: string) {
    return await User.findById(id);
  }

  async create(userData: any) {
    const newUser = new User(userData);
    await newUser.save();
    return newUser;
  }

  async update(id: string, updateData: any) {
    return await User.findByIdAndUpdate(id, updateData, { new: true });
  }
}

export const userRepository = new UserRepository();
