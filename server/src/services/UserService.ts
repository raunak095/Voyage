import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { userRepository } from '../repositories/UserRepository.js';

const JWT_SECRET = process.env.JWT_SECRET || 'sojournshieldsecret12345';

export class UserService {
  async registerUser(userData: any) {
    const { name, email, password } = userData;
    
    const existingUser = await userRepository.findByEmail(email);
    if (existingUser) {
      throw new Error('Email already registered');
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await userRepository.create({
      name,
      email,
      password: hashedPassword
    });

    const token = this.generateToken(user._id.toString(), user.role);
    return {
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role }
    };
  }

  async loginUser(credentials: any) {
    const { email, password } = credentials;

    const user = await userRepository.findByEmail(email);
    if (!user) {
      throw new Error('Invalid credentials');
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      throw new Error('Invalid credentials');
    }

    const token = this.generateToken(user._id.toString(), user.role);
    return {
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role }
    };
  }

  private generateToken(userId: string, role: string): string {
    return jwt.sign({ id: userId, role }, JWT_SECRET, { expiresIn: '7d' });
  }
}

export const userService = new UserService();
