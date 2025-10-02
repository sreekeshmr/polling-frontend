export interface Vote {
  id: string;
  pollId: string;
  userId: string;
  selectedOption: string;
  createdAt: Date;
}

export interface CastVoteRequest {
  selectedOption: string;
}