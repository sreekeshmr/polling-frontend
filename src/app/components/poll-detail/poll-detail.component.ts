import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { PollService } from '../../services/poll.service';
import { VotingService } from '../../services/voting.service';
import { Poll } from '../../models/poll.model';

@Component({
  selector: 'app-poll-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="row justify-content-center">
      <div class="col-md-8">
        <div class="card">
          <div class="card-header">
            <h4 class="mb-0">{{ poll?.title }}</h4>
          </div>
          <div class="card-body">
            <div *ngIf="!poll" class="text-center">
              <div class="spinner-border" role="status">
                <span class="visually-hidden">Loading...</span>
              </div>
            </div>

            <div *ngIf="poll">
              <p class="card-text">
                <span class="badge" [ngClass]="poll.isActive ? 'bg-success' : 'bg-secondary'">
                  {{ poll.isActive ? 'Active' : 'Ended' }}
                </span>
                <span class="badge bg-info ms-2">{{ poll.visibility }}</span>
                <span class="ms-2 text-muted">{{ poll.options.length }} options</span>
              </p>

              <div class="mb-3">
                <strong>Options:</strong>
                <ul class="list-group mt-2">
                  <li *ngFor="let option of poll.options" class="list-group-item">
                    {{ option }}
                  </li>
                </ul>
              </div>

              <div class="d-flex justify-content-between align-items-center">
                <small class="text-muted">
                  Created: {{ poll.createdAt | date:'medium' }}<br>
                  Expires: {{ poll.expiresAt | date:'medium' }}
                </small>
                <button class="btn btn-primary" [routerLink]="['/vote', poll.id]">
                  Vote Now
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class PollDetailComponent implements OnInit {
  poll: Poll | null = null;

  constructor(
    private route: ActivatedRoute,
    private pollService: PollService,
    private votingService: VotingService
  ) {}

  ngOnInit(): void {
    const pollId = this.route.snapshot.paramMap.get('id');
    if (pollId) {
      this.loadPoll(pollId);
    }
  }

  loadPoll(id: string): void {
    this.pollService.getPollById(id).subscribe({
      next: (poll) => {
        this.poll = poll;
      },
      error: (error) => {
        console.error('Error loading poll:', error);
      }
    });
  }
}