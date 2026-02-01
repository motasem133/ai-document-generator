import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DocumentService } from '../../services/document.service';
import { SubscriptionService } from '../../services/subscription.service';
import { Document } from '../../models/document.model';
import { Usage } from '../../models/subscription.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="container">
      <div class="dashboard-header">
        <h1>Dashboard</h1>
        <a routerLink="/generate" class="btn btn-primary">Generate New Document</a>
      </div>

      <div class="stats-grid">
        <div class="stat-card">
          <h3>Usage This Month</h3>
          <div class="stat-value">{{ usage?.currentUsage || 0 }} / {{ usage?.limit || 0 }}</div>
          <div class="progress-bar">
            <div class="progress-fill" [style.width.%]="getUsagePercentage()"></div>
          </div>
          <p class="stat-label">Plan: {{ usage?.planName || 'free' | titlecase }}</p>
        </div>

        <div class="stat-card">
          <h3>Total Documents</h3>
          <div class="stat-value">{{ usage?.totalDocuments || 0 }}</div>
        </div>

        <div class="stat-card">
          <h3>Remaining</h3>
          <div class="stat-value">{{ usage?.remaining || 0 }}</div>
          <p class="stat-label">Documents this month</p>
        </div>
      </div>

      <div class="card">
        <h2>Recent Documents</h2>
        <div *ngIf="loading" class="loading">Loading documents...</div>
        <div *ngIf="!loading && documents.length === 0" class="empty-state">
          <p>No documents yet. <a routerLink="/generate">Generate your first document</a></p>
        </div>
        <div *ngIf="!loading && documents.length > 0" class="documents-list">
          <div *ngFor="let doc of documents" class="document-item">
            <div class="document-info">
              <h3>{{ doc.title }}</h3>
              <p class="document-date">{{ doc.createdAt | date: 'medium' }}</p>
            </div>
            <div class="document-actions">
              <button class="btn btn-primary" (click)="viewDocument(doc.id)">View</button>
              <button class="btn btn-secondary" (click)="downloadPDF(doc.id)">Download PDF</button>
              <button class="btn btn-danger" (click)="deleteDocument(doc.id)">Delete</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 30px;
    }
    .dashboard-header h1 {
      color: white;
      font-size: 36px;
    }
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 20px;
      margin-bottom: 30px;
    }
    .stat-card {
      background: white;
      border-radius: 12px;
      padding: 24px;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    }
    .stat-card h3 {
      color: #666;
      font-size: 14px;
      margin-bottom: 10px;
      text-transform: uppercase;
    }
    .stat-value {
      font-size: 32px;
      font-weight: bold;
      color: #333;
      margin-bottom: 10px;
    }
    .stat-label {
      color: #666;
      font-size: 12px;
      margin-top: 5px;
    }
    .progress-bar {
      width: 100%;
      height: 8px;
      background: #e0e0e0;
      border-radius: 4px;
      overflow: hidden;
      margin: 10px 0;
    }
    .progress-fill {
      height: 100%;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      transition: width 0.3s ease;
    }
    .documents-list {
      display: flex;
      flex-direction: column;
      gap: 15px;
    }
    .document-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20px;
      background: #f8f9fa;
      border-radius: 8px;
      border-left: 4px solid #667eea;
    }
    .document-info h3 {
      margin-bottom: 5px;
      color: #333;
    }
    .document-date {
      color: #666;
      font-size: 14px;
    }
    .document-actions {
      display: flex;
      gap: 10px;
    }
    .empty-state {
      text-align: center;
      padding: 40px;
      color: #666;
    }
    .empty-state a {
      color: #667eea;
      text-decoration: none;
    }
  `]
})
export class DashboardComponent implements OnInit {
  documents: Document[] = [];
  usage: Usage | null = null;
  loading = false;

  constructor(
    private documentService: DocumentService,
    private subscriptionService: SubscriptionService
  ) {}

  ngOnInit() {
    this.loadDocuments();
    this.loadUsage();
  }

  loadDocuments() {
    this.loading = true;
    this.documentService.getDocuments().subscribe({
      next: (response) => {
        this.documents = response.documents;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading documents:', err);
        this.loading = false;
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

  getUsagePercentage(): number {
    if (!this.usage || this.usage.limit === 0) return 0;
    return (this.usage.currentUsage / this.usage.limit) * 100;
  }

  viewDocument(id: number) {
    // Navigate to document view or open modal
    console.log('View document:', id);
  }

  downloadPDF(id: number) {
    this.documentService.downloadPDF(id).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `document-${id}.pdf`;
        a.click();
        window.URL.revokeObjectURL(url);
      },
      error: (err) => {
        console.error('Error downloading PDF:', err);
        alert('Failed to download PDF');
      }
    });
  }

  deleteDocument(id: number) {
    if (confirm('Are you sure you want to delete this document?')) {
      this.documentService.deleteDocument(id).subscribe({
        next: () => {
          this.documents = this.documents.filter(doc => doc.id !== id);
          this.loadUsage();
        },
        error: (err) => {
          console.error('Error deleting document:', err);
          alert('Failed to delete document');
        }
      });
    }
  }
}

