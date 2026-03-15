import { mysqlDb } from '../db/mysqlService';
import { User, UserRole } from '../db/types';

export class AuthService {
  static async register(
    email: string,
    password: string,
    role: UserRole
  ): Promise<User> {
    const response = await mysqlDb.post<{ user: User }>('/auth.php?action=register', {
      email,
      password,
      role,
    });
    return response.user;
  }

  static async login(email: string, password: string): Promise<User> {
    const response = await mysqlDb.post<{ user: User }>('/auth.php?action=login', {
      email,
      password,
    });
    return response.user;
  }

  static async logout(): Promise<void> {
    await mysqlDb.post('/auth.php?action=logout', {});
  }

  static async getCurrentUser(): Promise<User | null> {
    const response = await mysqlDb.get<{ user: User | null }>('/auth.php?action=current');
    return response.user;
  }

  static async approveUser(userId: string): Promise<void> {
    await mysqlDb.put('/auth.php?action=approve', { userId });
  }

  static async rejectUser(userId: string): Promise<void> {
    await mysqlDb.delete(`/auth.php?action=reject&userId=${userId}`);
  }

  static async getAllUsers(): Promise<User[]> {
    const response = await mysqlDb.get<{ users: User[] }>('/users.php');
    return response.users;
  }

  static async getPendingUsers(): Promise<User[]> {
    const response = await mysqlDb.get<{ users: User[] }>('/users.php?approved=0');
    return response.users;
  }
}
