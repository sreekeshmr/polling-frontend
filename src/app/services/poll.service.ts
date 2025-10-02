import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { map, catchError, tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { Poll, CreatePollRequest, PollResult } from '../models/poll.model';

@Injectable({
  providedIn: 'root'
})
export class PollService {
  private apiUrl = `${environment.apiUrl}/polls`;

  constructor(private http: HttpClient) {}

  // Handle the nested response format
  private handlePollResponse(response: any): Poll[] {
    console.log('Processing poll response:', response);
    
    if (Array.isArray(response)) {
      return response;
    } else if (response && Array.isArray(response.polls)) {
      return response.polls;
    } else if (response && response.data && Array.isArray(response.data)) {
      return response.data;
    } else {
      console.warn('Unexpected poll response format:', response);
      return [];
    }
  }

  getAllPolls(): Observable<Poll[]> {
    return this.http.get<any>(this.apiUrl).pipe(
      tap(response => console.log('Raw getAllPolls response:', response)),
      map(response => this.handlePollResponse(response)),
      catchError(error => {
        console.error('Error fetching polls:', error);
        return of([]);
      })
    );
  }

  getActivePolls(): Observable<Poll[]> {
    return this.http.get<any>(`${this.apiUrl}/active`).pipe(
      tap(response => console.log('Raw getActivePolls response:', response)),
      map(response => this.handlePollResponse(response)),
      catchError(error => {
        console.error('Error fetching active polls:', error);
        return of([]);
      })
    );
  }

  getMyPolls(): Observable<Poll[]> {
    return this.http.get<any>(`${this.apiUrl}/my-polls`).pipe(
      tap(response => console.log('Raw getMyPolls response:', response)),
      map(response => this.handlePollResponse(response)),
      catchError(error => {
        console.error('Error fetching my polls:', error);
        return of([]);
      })
    );
  }

  getPollById(id: string): Observable<Poll> {
    return this.http.get<any>(`${this.apiUrl}/${id}`).pipe(
      map(response => {
        // Handle nested poll response
        if (response && response.poll) {
          return response.poll;
        } else if (response && response.data) {
          return response.data;
        } else {
          return response;
        }
      }),
      catchError(error => {
        console.error('Error fetching poll:', error);
        throw error;
      })
    );
  }

  createPoll(pollData: CreatePollRequest): Observable<Poll> {
    return this.http.post<any>(this.apiUrl, pollData).pipe(
      map(response => {
        if (response && response.poll) {
          return response.poll;
        } else if (response && response.data) {
          return response.data;
        } else {
          return response;
        }
      }),
      catchError(error => {
        console.error('Error creating poll:', error);
        throw error;
      })
    );
  }

  updatePoll(id: string, updateData: Partial<Poll>): Observable<Poll> {
    return this.http.patch<any>(`${this.apiUrl}/${id}`, updateData).pipe(
      map(response => {
        if (response && response.poll) {
          return response.poll;
        } else if (response && response.data) {
          return response.data;
        } else {
          return response;
        }
      }),
      catchError(error => {
        console.error('Error updating poll:', error);
        throw error;
      })
    );
  }

  deletePoll(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      catchError(error => {
        console.error('Error deleting poll:', error);
        throw error;
      })
    );
  }

  getPollStats(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/stats`).pipe(
      catchError(error => {
        console.error('Error fetching poll stats:', error);
        throw error;
      })
    );
  }

  canVote(pollId: string): Observable<{ canVote: boolean }> {
    return this.http.get<{ canVote: boolean }>(`${this.apiUrl}/${pollId}/can-vote`).pipe(
      catchError(error => {
        console.error('Error checking vote eligibility:', error);
        return of({ canVote: false });
      })
    );
  }

  hasVoted(pollId: string): Observable<{ hasVoted: boolean }> {
    return this.http.get<{ hasVoted: boolean }>(`${this.apiUrl}/${pollId}/has-voted`).pipe(
      catchError(error => {
        console.error('Error checking vote status:', error);
        return of({ hasVoted: false });
      })
    );
  }

  getMyVote(pollId: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${pollId}/my-vote`).pipe(
      catchError(error => {
        console.error('Error fetching my vote:', error);
        throw error;
      })
    );
  }

  addUserToPrivatePoll(pollId: string, email: string): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/${pollId}/allowed-users`, { email }).pipe(
      catchError(error => {
        console.error('Error adding user to private poll:', error);
        throw error;
      })
    );
  }

  removeUserFromPrivatePoll(pollId: string, email: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${pollId}/allowed-users`, {
      body: { email }
    }).pipe(
      catchError(error => {
        console.error('Error removing user from private poll:', error);
        throw error;
      })
    );
  }
}