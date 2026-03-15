import { mysqlDb } from '../db/mysqlService';
import { CompanyProfile } from '../db/types';

export class CompanyService {
  static async getProfile(userId: string): Promise<CompanyProfile | null> {
    const response = await mysqlDb.get<{ profile: CompanyProfile | null }>(
      `/companies.php?userId=${userId}`
    );
    return response.profile;
  }

  static async getAllProfiles(): Promise<CompanyProfile[]> {
    const response = await mysqlDb.get<{ profiles: CompanyProfile[] }>('/companies.php');
    return response.profiles;
  }

  static async createProfile(data: Omit<CompanyProfile, 'id' | 'createdAt' | 'updatedAt'>): Promise<CompanyProfile> {
    const response = await mysqlDb.post<{ profile: CompanyProfile }>('/companies.php', data);
    return response.profile;
  }

  static async updateProfile(data: CompanyProfile): Promise<void> {
    await mysqlDb.put('/companies.php', data);
  }
}
