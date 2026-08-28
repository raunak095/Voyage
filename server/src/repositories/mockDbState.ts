export interface MockUser {
  _id: string;
  name: string;
  email: string;
  password: string;
  role: string;
}

export interface MockJourney {
  _id: string;
  user: string;
  name: string;
  status: string;
  legs: any[];
  budgetLimit: number;
  arrivalDeadline: Date;
  passengers: number;
  isDemo: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface MockDisruption {
  _id: string;
  journey: string;
  legId: string;
  type: string;
  description: string;
  impactScore: number;
  resolved: boolean;
  resolvedWithAlternative?: string;
  detectedAt: Date;
}

export interface MockAlternative {
  _id: string;
  journey: string;
  disruption: string;
  legs: any[];
  price: number;
  score: number;
  status: string;
  reason: string;
  riskLevel: string;
}

export const mockUsers: MockUser[] = [];
export const mockJourneys: MockJourney[] = [];
export const mockDisruptions: MockDisruption[] = [];
export const mockAlternatives: MockAlternative[] = [];
