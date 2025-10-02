import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormArray } from '@angular/forms';
import { Router } from '@angular/router';
import { PollService } from '../../services/poll.service';
import { CreatePollRequest } from '../../models/poll.model';

@Component({
  selector: 'app-create-poll',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="row justify-content-center">
      <div class="col-md-8">
        <div class="card">
          <div class="card-header">
            <h4 class="mb-0">Create New Poll</h4>
          </div>
          <div class="card-body">
            <form [formGroup]="pollForm" (ngSubmit)="onSubmit()">
              <!-- Title -->
              <div class="mb-3">
                <label for="title" class="form-label">Poll Title</label>
                <input
                  type="text"
                  id="title"
                  class="form-control"
                  formControlName="title"
                  placeholder="Enter poll title">
                <div class="invalid-feedback" *ngIf="pollForm.get('title')?.invalid && pollForm.get('title')?.touched">
                  Title is required and must be at least 3 characters
                </div>
              </div>

              <!-- Visibility -->
              <div class="mb-3">
                <label class="form-label">Visibility</label>
                <select class="form-select" formControlName="visibility">
                  <option value="public">Public</option>
                  <option value="private">Private</option>
                </select>
              </div>

              <!-- Duration -->
              <div class="mb-3">
                <label for="durationHours" class="form-label">Duration (hours)</label>
                <input
                  type="number"
                  id="durationHours"
                  class="form-control"
                  formControlName="durationHours"
                  min="0.1"
                  step="0.1">
                <div class="form-text">How long the poll should be active</div>
              </div>

              <!-- Options -->
              <div class="mb-3">
                <label class="form-label">Options</label>
                <div formArrayName="options">
                  <div *ngFor="let option of options.controls; let i = index" class="input-group mb-2">
                    <input
                      type="text"
                      class="form-control"
                      [formControlName]="i"
                      [placeholder]="'Option ' + (i + 1)">
                    <button
                      type="button"
                      class="btn btn-outline-danger"
                      (click)="removeOption(i)"
                      [disabled]="options.length <= 2">
                      Remove
                    </button>
                  </div>
                </div>
                <button type="button" class="btn btn-outline-primary btn-sm" (click)="addOption()">
                  Add Option
                </button>
              </div>

              <!-- Allowed Users (for private polls) -->
              <div class="mb-3" *ngIf="pollForm.get('visibility')?.value === 'private'">
                <label class="form-label">Allowed Users</label>
                <div formArrayName="allowedUserEmails">
                  <div *ngFor="let email of allowedUserEmails.controls; let i = index" class="input-group mb-2">
                    <input
                      type="email"
                      class="form-control"
                      [formControlName]="i"
                      placeholder="Enter user email">
                    <button
                      type="button"
                      class="btn btn-outline-danger"
                      (click)="removeAllowedUser(i)">
                      Remove
                    </button>
                  </div>
                </div>
                <button type="button" class="btn btn-outline-primary btn-sm" (click)="addAllowedUser()">
                  Add User
                </button>
              </div>

              <!-- Submit Button -->
              <div class="d-grid gap-2">
                <button
                  type="submit"
                  class="btn btn-primary"
                  [disabled]="pollForm.invalid">
                  Create Poll
                </button>
                <button
                  type="button"
                  class="btn btn-outline-secondary"
                  routerLink="/polls">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  `
})
export class CreatePollComponent {
  pollForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private pollService: PollService,
    private router: Router
  ) {
    this.pollForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(3)]],
      visibility: ['public', Validators.required],
      durationHours: [1, [Validators.required, Validators.min(0.1)]],
      options: this.fb.array([
        this.fb.control('', Validators.required),
        this.fb.control('', Validators.required)
      ], Validators.required),
      allowedUserEmails: this.fb.array([])
    });

    // Watch for visibility changes
    this.pollForm.get('visibility')?.valueChanges.subscribe(visibility => {
      if (visibility === 'private') {
        this.addAllowedUser();
      } else {
        this.allowedUserEmails.clear();
      }
    });
  }

  get options(): FormArray {
    return this.pollForm.get('options') as FormArray;
  }

  get allowedUserEmails(): FormArray {
    return this.pollForm.get('allowedUserEmails') as FormArray;
  }

  addOption(): void {
    this.options.push(this.fb.control('', Validators.required));
  }

  removeOption(index: number): void {
    if (this.options.length > 2) {
      this.options.removeAt(index);
    }
  }

  addAllowedUser(): void {
    this.allowedUserEmails.push(this.fb.control('', [Validators.required, Validators.email]));
  }

  removeAllowedUser(index: number): void {
    this.allowedUserEmails.removeAt(index);
  }

  onSubmit(): void {
    if (this.pollForm.valid) {
      const formValue = this.pollForm.value;
      const pollData: CreatePollRequest = {
        title: formValue.title,
        options: formValue.options.filter((opt: string) => opt.trim() !== ''),
        visibility: formValue.visibility,
        durationHours: formValue.durationHours
      };

      if (formValue.visibility === 'private' && formValue.allowedUserEmails.length > 0) {
        pollData.allowedUserEmails = formValue.allowedUserEmails.filter((email: string) => email.trim() !== '');
      }

      this.pollService.createPoll(pollData).subscribe({
        next: () => {
          this.router.navigate(['/polls']);
        },
        error: (error) => {
          console.error('Error creating poll:', error);
        }
      });
    }
  }
}