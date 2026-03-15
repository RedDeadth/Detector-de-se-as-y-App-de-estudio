import { mysqlDb } from '../db/mysqlService';
import { ChatMessage } from '../db/types';

export class MessageService {
  static async getMessages(matchId: string): Promise<ChatMessage[]> {
    const response = await mysqlDb.get<{ messages: ChatMessage[] }>(
      `/messages.php?matchId=${matchId}`
    );
    return response.messages;
  }

  static async sendMessage(data: Omit<ChatMessage, 'id' | 'createdAt'>): Promise<ChatMessage> {
    const response = await mysqlDb.post<{ message: ChatMessage }>('/messages.php', data);
    return response.message;
  }
}
