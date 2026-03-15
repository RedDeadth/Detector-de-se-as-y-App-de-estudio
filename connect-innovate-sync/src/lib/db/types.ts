// User roles
export type UserRole = 'admin' | 'investigador' | 'empresa';

// Company types
export type CompanyType = 'helice_unsa' | 'helice_externa';

// Match status
export type MatchStatus = 'matched' | 'solicitud_enviada' | 'chat_activo' | 'rechazado';

// Base User
export interface User {
  id: string;
  email: string;
  password: string; // In production, this would be hashed
  role: UserRole;
  approved: boolean;
  createdAt: string;
  updatedAt: string;
}

// Researcher Profile
export interface ResearcherProfile {
  id: string;
  userId: string;
  descripcion_capacidad: string;
  problemas_que_pueden_resolver: string;
  tipos_proyectos: string[];
  equipamiento: string[];
  clave: string;
  palabras_clave: string[];
  createdAt: string;
  updatedAt: string;
}

// Company Profile
export interface CompanyProfile {
  id: string;
  userId: string;
  companyType: CompanyType;
  // For helice_unsa
  unidad_academica?: string;
  unidad_investigacion?: string;
  // For helice_externa
  organizacion?: string;
  dias_interes?: string[];
  createdAt: string;
  updatedAt: string;
}

// Challenge
export interface Challenge {
  id: string;
  companyId: string;
  titulo: string;
  descripcion: string;
  impacto: string;
  intentos_previos: string;
  solucion_imaginada: string;
  palabras_clave: string[];
  adjunto_url?: string;
  approved: boolean;
  createdAt: string;
  updatedAt: string;
}

// Match
export interface Match {
  id: string;
  challengeId: string;
  researcherId: string;
  score: number;
  status: MatchStatus;
  createdAt: string;
  updatedAt: string;
}

// Chat Message
export interface ChatMessage {
  id: string;
  matchId: string;
  senderId: string;
  message: string;
  createdAt: string;
}

// Combined types for views
export interface ResearcherWithUser extends ResearcherProfile {
  user: User;
}

export interface CompanyWithUser extends CompanyProfile {
  user: User;
}

export interface ChallengeWithCompany extends Challenge {
  company: CompanyProfile;
  companyUser: User;
}

export interface MatchWithDetails extends Match {
  challenge: Challenge;
  researcher: ResearcherProfile;
  researcherUser: User;
  company: CompanyProfile;
  companyUser: User;
}
