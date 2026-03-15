import { mysqlDb } from '../db/mysqlService';
import { Match } from '../db/types';

export class MatchingService {
  // Execute matching algorithm (now handled by PHP backend)
  static async executeMatching(): Promise<Match[]> {
    const response = await mysqlDb.post<{ matches: Match[]; count: number }>(
      '/matches.php?action=execute',
      {}
    );
    return response.matches;
  }

  // Get matches for a researcher
  static async getResearcherMatches(researcherId: string): Promise<Match[]> {
    const response = await mysqlDb.get<{ matches: Match[] }>(
      `/matches.php?researcherId=${researcherId}`
    );
    return response.matches;
  }

  // Get matches for a challenge (company)
  static async getChallengeMatches(challengeId: string): Promise<Match[]> {
    const response = await mysqlDb.get<{ matches: Match[] }>(
      `/matches.php?challengeId=${challengeId}`
    );
    return response.matches;
  }

  // Update match status
  static async updateMatchStatus(matchId: string, status: Match['status']): Promise<void> {
    await mysqlDb.put('/matches.php', { id: matchId, status });
  }

  // Get all matches
  static async getAllMatches(): Promise<Match[]> {
    const response = await mysqlDb.get<{ matches: Match[] }>('/matches.php');
    return response.matches;
  }
}
