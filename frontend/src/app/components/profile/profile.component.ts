import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../services/auth.service';
import { SubscriptionService } from '../../services/subscription.service';
import { Usage } from '../../models/subscription.model';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="container">
      <div class="card">
        <h1>Profile</h1>
        <div *ngIf="user" class="profile-info">
          <div class="info-item">
            <label>Name:</label>
            <span>{{ user.firstName }} {{ user.lastName }}</span>
          </div>
          <div class="info-item">
            <label>Email:</label>
            <span>{{ user.email }}</span>
          </div>
          <div class="info-item" *ngIf="user.createdAt">
            <label>Member Since:</label>
            <span>{{ user.createdAt | date: 'mediumDate' }}</span>
          </div>
        </div>
      </div>

      <div class="card">
        <h2>Usage Statistics</h2>
        <div *ngIf="usage" class="usage-stats">
          <div class="stat-item">
            <label>Current Plan:</label>
            <span class="badge">{{ usage.planName | titlecase }}</span>
          </div>
          <div class="stat-item">
            <label>Documents This Month:</label>
            <span>{{ usage.currentUsage }} / {{ usage.limit }}</span>
          </div>
          <div class="stat-item">
            <label>Remaining:</label>
            <span>{{ usage.remaining }}</span>
          </div>
          <div class="stat-item">
            <label>Total Documents:</label>
            <span>{{ usage.totalDocuments }}</span>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    h1, h2 {
      color: white;
      margin-bottom: 20px;
    }
    .profile-info,
    .usage-stats {
      display: flex;
      flex-direction: column;
      gap: 15px;
    }
    .info-item,
    .stat-item {
      display: flex;
      justify-content: space-between;
      padding: 15px;
      background: #f8f9fa;
      border-radius: 8px;
    }
    .info-item label,
    .stat-item label {
      font-weight: 600;
      color: #666;
    }
    .badge {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 4px 12px;
      border-radius: 12px;
      font-size: 12px;
      font-weight: 600;
    }
  `]
})
export class ProfileComponent implements OnInit {
  user: any = null;
  usage: Usage | null = null;

  constructor(
    private authService: AuthService,
    private subscriptionService: SubscriptionService,
    private http: HttpClient
  ) {}

  ngOnInit() {
    this.user = this.authService.getCurrentUser();
    this.loadProfile();
    this.loadUsage();
  }

  loadProfile() {
    this.http.get('http://localhost:3000/api/user/profile').subscribe({
      next: (response: any) => {
        this.user = response.user;
      },
      error: (err) => {
        console.error('Error loading profile:', err);
      }
    });
  }

  loadUsage() {
    this.subscriptionService.getUsage().subscribe({
      next: (response) => {
        this.usage = response.usage;
      },
      error: (err) => {
        console.error('Error loading usage:', err);
      }
    });
  }
}

