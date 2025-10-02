export interface User {
  id: string;
  email: string;
  role: 'user' | 'admin';
  createdAt: string;
  updatedAt: string;
}

export interface Vote {
  id: string;
  selectedOption: string;
  createdAt: string;
}

export interface Poll {
  id: string;
  title: string;
  options: string[];
  visibility: 'public' | 'private';
  status: 'active' | 'expired';
  expiresAt: string;
  createdBy: User;
  votes: Vote[];
  allowedUsers: any[];
  totalVotes: number;
  createdAt: string;
  updatedAt: string;
  // Frontend computed properties
  isActive?: boolean;
}

export interface CreatePollRequest {
  title: string;
  options: string[];
  visibility: 'public' | 'private';
  durationHours: number;
  allowedUserEmails?: string[];
}

export interface PollResult {
  pollId: string;
  results: { [option: string]: number };
  totalVotes: number;
}

// API Response interfaces
export interface PollsResponse {
  message: string;
  polls: Poll[];
  count: number;
}

export interface PollResponse {
  message: string;
  poll: Poll;
}