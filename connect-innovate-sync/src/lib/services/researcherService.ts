import { mysqlDb } from '../db/mysqlService';
import { ResearcherProfile } from '../db/types';

export class ResearcherService {
  static async getProfile(userId: string): Promise<ResearcherProfile | null> {
    const response = await mysqlDb.get<{ profile: ResearcherProfile | null }>(
      `/researchers.php?userId=${userId}`
    );
    return response.profile;
  }

  static async getAllProfiles(): Promise<ResearcherProfile[]> {
    const response = await mysqlDb.get<{ profiles: ResearcherProfile[] }>('/researchers.php');
    return response.profiles;
  }

  static async createProfile(data: Omit<ResearcherProfile, 'id' | 'createdAt' | 'updatedAt'>): Promise<ResearcherProfile> {
    const response = await mysqlDb.post<{ profile: ResearcherProfile }>('/researchers.php', data);
    return response.profile;
  }

  static async updateProfile(data: ResearcherProfile): Promise<void> {
    await mysqlDb.put('/researchers.php', data);
  }
}
