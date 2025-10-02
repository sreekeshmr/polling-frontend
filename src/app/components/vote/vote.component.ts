import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { PollService } from '../../services/poll.service';
import { VotingService } from '../../services/voting.service';
import { Poll, PollResult } from '../../models/poll.model';

@Component({
  selector: 'app-vote',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="row justify-content-center">
      <div class="col-md-8">
        <div class="card">
          <div class="card-header bg-primary text-white">
            <h4 class="mb-0">
              <i class="fas fa-vote-yea me-2"></i>
              Cast Your Vote
            </h4>
          </div>
          <div class="card-body">
            
            <!-- Loading State -->
            <div *ngIf="loading" class="text-center py-4">
              <div class="spinner-border text-primary" role="status">
                <span class="visually-hidden">Loading...</span>
              </div>
              <p class="mt-2">Loading poll...</p>
            </div>

            <!-- Poll Content -->
            <div *ngIf="poll && !loading">
              <h5 class="card-title text-center mb-4">{{ poll.title }}</h5>
              
              <!-- Voting Interface -->
              <div *ngIf="!hasVoted && canVote && !votingSuccess" class="voting-interface">
                <p class="text-center text-muted mb-3">Please select one option:</p>
                <div class="list-group">
                  <button
                    *ngFor="let option of poll.options"
                    type="button"
                    class="list-group-item list-group-item-action vote-option"
                    (click)="selectOption(option)"
                    [class.active]="selectedOption === option"
                    [disabled]="votingInProgress">
                    <div class="d-flex justify-content-between align-items-center">
                      <span>{{ option }}</span>
                      <i class="fas fa-check" *ngIf="selectedOption === option"></i>
                    </div>
                  </button>
                </div>
                
                <div class="mt-3 text-center">
                  <button
                    class="btn btn-success btn-lg px-5"
                    (click)="castVote()"
                    [disabled]="!selectedOption || votingInProgress">
                    <span *ngIf="votingInProgress" class="spinner-border spinner-border-sm me-2"></span>
                    {{ votingInProgress ? 'Casting Vote...' : 'Cast Vote' }}
                  </button>
                </div>
              </div>

              <!-- Already Voted -->
              <div *ngIf="hasVoted && !votingSuccess" class="alert alert-info">
  <i class="fas fa-info-circle me-2"></i>
  You have already voted in this poll. Results are shown below.
</div>

              <!-- Cannot Vote -->
              <div *ngIf="!canVote && !hasVoted" class="alert alert-warning">
                <i class="fas fa-exclamation-triangle me-2"></i>
                You are not eligible to vote in this poll.
              </div>

            <!-- Voting Success -->
<div *ngIf="votingSuccess" class="alert alert-success text-center">
  <i class="fas fa-check-circle me-2"></i>
  <strong>Vote cast successfully!</strong>
  <p class="mb-0 mt-2">Thank you for voting! Results are shown below.</p>
</div>

              <!-- Quick Results Preview -->
              <div *ngIf="(hasVoted || votingSuccess) && pollResults" class="mt-4">
                <h6 class="text-center mb-3">Current Results</h6>
                <div *ngFor="let option of poll.options" class="result-item mb-2">
                  <div class="d-flex justify-content-between mb-1">
                    <span>{{ option }}</span>
                    <span class="text-muted">
                      {{ getVoteCount(option) }} votes 
                      ({{ getVotePercentage(option) }}%)
                    </span>
                  </div>
                  <div class="progress" style="height: 8px;">
                    <div class="progress-bar" 
                         [style.width.%]="getVotePercentage(option)"
                         [class.bg-success]="getVoteCount(option) === getMaxVotes()">
                    </div>
                  </div>
                </div>
                <div class="text-center mt-3">
                  <small class="text-muted">
                    Total votes: {{ getTotalVotes() }}
                  </small>
                </div>
              </div>

              <!-- Error Message -->
              <div *ngIf="errorMessage" class="alert alert-danger mt-3">
                <i class="fas fa-exclamation-circle me-2"></i>
                {{ errorMessage }}
              </div>
            </div>

            <!-- Back Button -->
            <div class="text-center mt-4">
              <button class="btn btn-outline-secondary" (click)="goBack()">
                <i class="fas fa-arrow-left me-2"></i>
                Back to Polls
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class VoteComponent implements OnInit {
  poll: Poll | null = null;
  selectedOption: string = '';
  hasVoted: boolean = false;
  canVote: boolean = false;
  votingInProgress: boolean = false;
  votingSuccess: boolean = false;
  loading: boolean = true;
  errorMessage: string = '';
  pollResults: PollResult | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private pollService: PollService,
    private votingService: VotingService
  ) {}

  ngOnInit(): void {
    const pollId = this.route.snapshot.paramMap.get('id');
    if (pollId) {
      this.loadPoll(pollId);
      this.checkVotingStatus(pollId);
    }
  }

  loadPoll(id: string): void {
    this.pollService.getPollById(id).subscribe({
      next: (poll) => {
        this.poll = poll;
        this.loadResults(id);
      },
      error: (error) => {
        this.errorMessage = 'Failed to load poll';
        this.loading = false;
        console.error('Error loading poll:', error);
      }
    });
  }

loadResults(pollId: string): void {
  this.votingService.getPollResults(pollId).subscribe({
    next: (results) => {
      console.log('Raw results from API:', results);
      this.pollResults = results;
      console.log('pollResults after assignment:', this.pollResults);
      console.log('totalVotes value:', this.pollResults?.totalVotes);
    },
    error: (error) => {
      console.error('Error loading results:', error);
    }
  });
}

  checkVotingStatus(pollId: string): void {
    this.pollService.hasVoted(pollId).subscribe({
      next: (response) => {
        this.hasVoted = response.hasVoted;
      },
      complete: () => {
        this.loading = false;
      }
    });

    this.pollService.canVote(pollId).subscribe({
      next: (response) => {
        this.canVote = response.canVote;
      }
    });
  }

  selectOption(option: string): void {
    this.selectedOption = option;
  }

castVote(): void {
  if (!this.selectedOption || !this.poll) return;

  this.votingInProgress = true;
  this.errorMessage = '';

  this.votingService.castVote(this.poll.id, { selectedOption: this.selectedOption }).subscribe({
    next: () => {
      this.votingSuccess = true;
      this.hasVoted = true;
      this.votingInProgress = false;
      
      this.loadResults(this.poll!.id);
    
    },
    error: (error) => {
      this.errorMessage = error.error?.message || 'Failed to cast vote';
      this.votingInProgress = false;
    }
  });
}

  getVoteCount(option: string): number {
    return this.pollResults?.results[option] || 0;
  }

getVotePercentage(option: string): number {
  const totalVotes = this.getTotalVotes();
  const voteCount = this.getVoteCount(option);
  
  // Safe check for division by zero
  if (!totalVotes || totalVotes === 0) return 0;
  
  const percentage = (voteCount / totalVotes) * 100;
  return Math.round(percentage) || 0; // Ensure it's never NaN
}

getTotalVotes(): number {
  if (!this.pollResults) return 0;
  
  // Use totalVotes from pollResults if available
  if (this.pollResults.totalVotes !== undefined) {
    return this.pollResults.totalVotes;
  }
  
  // Otherwise calculate from individual results
  if (this.pollResults.results) {
    return Object.values(this.pollResults.results).reduce((sum, count) => sum + count, 0);
  }
  
  return 0;
}

  getMaxVotes(): number {
    if (!this.pollResults) return 0;
    return Math.max(...Object.values(this.pollResults.results));
  }

  viewResults(): void {
    if (this.poll) {
      this.router.navigate(['/polls', this.poll.id]);
    }
  }

  goBack(): void {
    this.router.navigate(['/polls']);
  }
}