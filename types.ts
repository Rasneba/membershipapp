export enum MembershipType {
  GYM = 'GYM',
  PARKING = 'PARKING'
}

export enum PlanDuration {
  DAILY = 'Daily',
  MONTHLY = 'Monthly',
  YEARLY = 'Yearly'
}

export interface Plan {
  id: string;
  type: MembershipType;
  name: string;
  price: number;
  duration: PlanDuration;
  features: string[];
}

export interface UserMembership {
  id: string;
  planId: string;
  type: MembershipType;
  startDate: string;
  expiryDate: string;
  isActive: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  balance: number;
  memberships: UserMembership[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export interface GateLog {
  id: string;
  timestamp: string;
  type: 'ENTRY' | 'EXIT';
  location: string;
}

export enum Tab {
  HOME = 'home',
  GYM = 'gym',
  PARKING = 'parking',
  ASSISTANT = 'assistant',
  PROFILE = 'profile'
}