import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { PollService } from '../../services/poll.service';
import { Poll } from '../../models/poll.model';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-poll-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-4">
      <h2>Polls</h2>
      <button *ngIf="authService.isAdmin()" class="btn btn-primary" routerLink="/create-poll">
        + Create New Poll
      </button>
    </div>

    <!-- Loading State -->
    <div *ngIf="loading" class="text-center py-4">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Loading...</span>
      </div>
      <p class="mt-2">Loading polls...</p>
    </div>

    <!-- Error State -->
    <div *ngIf="errorMessage" class="alert alert-danger">
      {{ errorMessage }}
    </div>

    <!-- Polls List with Tabs -->
    <div *ngIf="!loading && polls.length > 0" class="row">
      <div class="col-12">
        <div class="card">
          <div class="card-header">
            <!-- Tabs Navigation -->
            <ul class="nav nav-tabs card-header-tabs">
              <li class="nav-item">
                <a class="nav-link" [class.active]="activeTab === 'all'" 
                   (click)="setActiveTab('all')" style="cursor: pointer;">
                  All Polls ({{polls.length}})
                </a>
              </li>
              <li class="nav-item">
                <a class="nav-link" [class.active]="activeTab === 'active'" 
                   (click)="setActiveTab('active')" style="cursor: pointer;">
                  Active Polls ({{activePolls.length}})
                </a>
              </li>
              <li class="nav-item" *ngIf="authService.isAdmin()">
                <a class="nav-link" [class.active]="activeTab === 'my'" 
                   (click)="setActiveTab('my')" style="cursor: pointer;">
                  My Polls ({{myPolls.length}})
                </a>
              </li>
            </ul>
          </div>
          <div class="card-body">
            <div *ngFor="let poll of getDisplayedPolls()" class="card mb-3 poll-card">
              <div class="card-body">
                <h5 class="card-title">{{ poll.title }}</h5>
                <p class="card-text">
                  <span class="badge" [ngClass]="poll.status === 'active' ? 'bg-success' : 'bg-secondary'">
                    {{ poll.status === 'active' ? 'Active' : 'Ended' }}
                  </span>
                  <span class="badge bg-info ms-2">{{ poll.visibility }}</span>
                  <span class="badge bg-primary ms-2">{{ poll.totalVotes }} votes</span>
                  <span class="ms-2 text-muted">{{ poll.options.length }} options</span>
                </p>
                
                <div class="mt-2">
                  <strong>Options:</strong>
                  <div class="mt-1">
                    <span *ngFor="let option of poll.options" class="badge bg-light text-dark me-1">
                      {{ option }}
                    </span>
                  </div>
                </div>

                <div class="d-flex justify-content-between align-items-center mt-3">
                  <small class="text-muted">
                    Created by: {{ poll.createdBy.email }} • 
                    Expires: {{ poll.expiresAt | date:'short' }}
                  </small>
                  <div>
                    <button class="btn btn-primary btn-sm" [routerLink]="['/vote', poll.id]">
                      Vote Now
                    </button>
                    <button class="btn btn-outline-info btn-sm ms-2" [routerLink]="['/polls', poll.id]">
                      Details
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- No Polls State -->
    <div *ngIf="!loading && getDisplayedPolls().length === 0" class="text-center py-5">
      <div class="alert alert-info">
        <h5>No Polls Available</h5>
        <p *ngIf="activeTab === 'my'">You haven't created any polls yet.</p>
        <p *ngIf="activeTab !== 'my'">There are no polls to display at the moment.</p>
        <button *ngIf="authService.isAdmin() && activeTab === 'my'" class="btn btn-primary" routerLink="/create-poll">
          Create Your First Poll
        </button>
      </div>
    </div>
  `
})
export class PollListComponent implements OnInit {
  polls: Poll[] = [];
  activePolls: Poll[] = [];
  myPolls: Poll[] = [];
  activeTab: 'all' | 'active' | 'my' = 'all';
  loading: boolean = true;
  errorMessage: string = '';

  constructor(
    private pollService: PollService,
    public authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadPolls();
  }

  loadPolls(): void {
    this.loading = true;
    this.errorMessage = '';

    // Load all polls
    this.pollService.getAllPolls().subscribe({
      next: (polls) => {
        this.polls = polls;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading polls:', error);
        this.errorMessage = 'Failed to load polls';
        this.loading = false;
        this.polls = [];
      }
    });

    // Load active polls
    this.pollService.getActivePolls().subscribe({
      next: (polls) => {
        this.activePolls = polls;
      },
      error: (error) => {
        console.error('Error loading active polls:', error);
        this.activePolls = [];
      }
    });

    // Load my polls (admin only)
    if (this.authService.isAdmin()) {
      this.pollService.getMyPolls().subscribe({
        next: (polls) => {
          this.myPolls = polls;
          console.log('My polls loaded:', polls);
        },
        error: (error) => {
          console.error('Error loading my polls:', error);
          this.myPolls = [];
        }
      });
    }
  }

  setActiveTab(tab: 'all' | 'active' | 'my'): void {
    this.activeTab = tab;
  }

  getDisplayedPolls(): Poll[] {
    switch (this.activeTab) {
      case 'all': return this.polls;
      case 'active': return this.activePolls;
      case 'my': return this.myPolls;
      default: return this.polls;
    }
  }
}