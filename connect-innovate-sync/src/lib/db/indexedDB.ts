import {
  User,
  ResearcherProfile,
  CompanyProfile,
  Challenge,
  Match,
  ChatMessage,
} from './types';

const DB_NAME = 'matchmaking_db';
const DB_VERSION = 1;

class IndexedDBService {
  private db: IDBDatabase | null = null;

  async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // Users store
        if (!db.objectStoreNames.contains('users')) {
          const userStore = db.createObjectStore('users', { keyPath: 'id' });
          userStore.createIndex('email', 'email', { unique: true });
          userStore.createIndex('role', 'role', { unique: false });
        }

        // Researcher profiles store
        if (!db.objectStoreNames.contains('researcher_profiles')) {
          const researcherStore = db.createObjectStore('researcher_profiles', { keyPath: 'id' });
          researcherStore.createIndex('userId', 'userId', { unique: true });
        }

        // Company profiles store
        if (!db.objectStoreNames.contains('company_profiles')) {
          const companyStore = db.createObjectStore('company_profiles', { keyPath: 'id' });
          companyStore.createIndex('userId', 'userId', { unique: true });
        }

        // Challenges store
        if (!db.objectStoreNames.contains('challenges')) {
          const challengeStore = db.createObjectStore('challenges', { keyPath: 'id' });
          challengeStore.createIndex('companyId', 'companyId', { unique: false });
          challengeStore.createIndex('approved', 'approved', { unique: false });
        }

        // Matches store
        if (!db.objectStoreNames.contains('matches')) {
          const matchStore = db.createObjectStore('matches', { keyPath: 'id' });
          matchStore.createIndex('challengeId', 'challengeId', { unique: false });
          matchStore.createIndex('researcherId', 'researcherId', { unique: false });
          matchStore.createIndex('status', 'status', { unique: false });
        }

        // Chat messages store
        if (!db.objectStoreNames.contains('chat_messages')) {
          const chatStore = db.createObjectStore('chat_messages', { keyPath: 'id' });
          chatStore.createIndex('matchId', 'matchId', { unique: false });
          chatStore.createIndex('senderId', 'senderId', { unique: false });
        }

        // Current user session (single record)
        if (!db.objectStoreNames.contains('session')) {
          db.createObjectStore('session', { keyPath: 'key' });
        }
      };
    });
  }

  // Generic CRUD operations
  async add<T>(storeName: string, data: T): Promise<string> {
    if (!this.db) throw new Error('Database not initialized');
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.add(data);

      request.onsuccess = () => resolve(request.result as string);
      request.onerror = () => reject(request.error);
    });
  }

  async get<T>(storeName: string, id: string): Promise<T | undefined> {
    if (!this.db) throw new Error('Database not initialized');
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([storeName], 'readonly');
      const store = transaction.objectStore(storeName);
      const request = store.get(id);

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async getAll<T>(storeName: string): Promise<T[]> {
    if (!this.db) throw new Error('Database not initialized');
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([storeName], 'readonly');
      const store = transaction.objectStore(storeName);
      const request = store.getAll();

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async getByIndex<T>(storeName: string, indexName: string, value: any): Promise<T[]> {
    if (!this.db) throw new Error('Database not initialized');
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([storeName], 'readonly');
      const store = transaction.objectStore(storeName);
      const index = store.index(indexName);
      const request = index.getAll(value);

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async update<T>(storeName: string, data: T): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.put(data);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async delete(storeName: string, id: string): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.delete(id);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  // Session management
  async setSession(userId: string): Promise<void> {
    return this.update('session', { key: 'current_user', userId });
  }

  async getSession(): Promise<{ userId: string } | undefined> {
    return this.get('session', 'current_user');
  }

  async clearSession(): Promise<void> {
    return this.delete('session', 'current_user');
  }
}

export const db = new IndexedDBService();
