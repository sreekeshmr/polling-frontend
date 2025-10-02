
import { Routes } from '@angular/router';
import { AuthGuard } from './guards/auth.guard';
import { AdminGuard } from './guards/admin.guard';

export const routes: Routes = [
  { 
    path: 'login', 
    loadComponent: () => import('./components/login/login.component').then(m => m.LoginComponent) 
  },
  { 
    path: 'register', 
    loadComponent: () => import('./components/register/register.component').then(m => m.RegisterComponent) 
  },
  { 
    path: 'polls', 
    loadComponent: () => import('./components/poll-list/poll-list.component').then(m => m.PollListComponent),
    canActivate: [AuthGuard]
  },
  { 
    path: 'polls/:id', 
    loadComponent: () => import('./components/poll-detail/poll-detail.component').then(m => m.PollDetailComponent),
    canActivate: [AuthGuard]
  },
  { 
    path: 'create-poll', 
    loadComponent: () => import('./components/create-poll/create-poll.component').then(m => m.CreatePollComponent),
    canActivate: [AuthGuard, AdminGuard]
  },
  { 
    path: 'vote/:id', 
    loadComponent: () => import('./components/vote/vote.component').then(m => m.VoteComponent),
    canActivate: [AuthGuard]
  },
  { path: '', redirectTo: '/polls', pathMatch: 'full' },
  { path: '**', redirectTo: '/polls' }
];
