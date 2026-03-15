import { mysqlDb } from '../db/mysqlService';
import { Challenge } from '../db/types';

export class ChallengeService {
  static async getAllChallenges(): Promise<Challenge[]> {
    const response = await mysqlDb.get<{ challenges: Challenge[] }>('/challenges.php');
    return response.challenges;
  }

  static async getApprovedChallenges(): Promise<Challenge[]> {
    const response = await mysqlDb.get<{ challenges: Challenge[] }>('/challenges.php?approved=1');
    return response.challenges;
  }

  static async getPendingChallenges(): Promise<Challenge[]> {
    const response = await mysqlDb.get<{ challenges: Challenge[] }>('/challenges.php?approved=0');
    return response.challenges;
  }

  static async getChallengesByCompany(companyId: string): Promise<Challenge[]> {
    const response = await mysqlDb.get<{ challenges: Challenge[] }>(
      `/challenges.php?companyId=${companyId}`
    );
    return response.challenges;
  }

  static async createChallenge(data: Omit<Challenge, 'id' | 'approved' | 'createdAt' | 'updatedAt'>): Promise<Challenge> {
    const response = await mysqlDb.post<{ challenge: Challenge }>('/challenges.php', data);
    return response.challenge;
  }

  static async updateChallenge(data: Challenge): Promise<void> {
    await mysqlDb.put('/challenges.php', data);
  }

  static async approveChallenge(id: string): Promise<void> {
    await mysqlDb.put('/challenges.php?action=approve', { id });
  }

  static async deleteChallenge(id: string): Promise<void> {
    await mysqlDb.delete(`/challenges.php?id=${id}`);
  }
}
