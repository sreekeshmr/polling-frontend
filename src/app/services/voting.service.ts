import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { CastVoteRequest, Vote } from '../models/vote.model';
import { PollResult } from '../models/poll.model';

@Injectable({
  providedIn: 'root'
})
export class VotingService {
  private apiUrl = `${environment.apiUrl}/voting`;

  constructor(private http: HttpClient) {}

  castVote(pollId: string, voteData: CastVoteRequest): Observable<Vote> {
    return this.http.post<Vote>(`${this.apiUrl}/${pollId}/vote`, voteData);
  }

  getPollResults(pollId: string): Observable<PollResult> {
    return this.http.get<PollResult>(`${this.apiUrl}/${pollId}/results`);
  }

  getMyVotes(): Observable<Vote[]> {
    return this.http.get<Vote[]>(`${this.apiUrl}/my-votes`);
  }

  deleteVote(pollId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${pollId}/vote`);
  }
}