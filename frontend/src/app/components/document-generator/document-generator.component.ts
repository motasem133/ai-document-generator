import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { DocumentService } from '../../services/document.service';

@Component({
  selector: 'app-document-generator',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container">
      <div class="card">
        <h1>Generate AI Document</h1>
        <form (ngSubmit)="onSubmit()" #generateForm="ngForm">
          <div class="form-group">
            <label for="prompt">What would you like to generate?</label>
            <textarea
              id="prompt"
              name="prompt"
              [(ngModel)]="prompt"
              required
              placeholder="e.g., Generate a business proposal for a software development project..."
              #promptInput="ngModel"
            ></textarea>
            <div class="error" *ngIf="promptInput.invalid && promptInput.touched">
              Prompt is required
            </div>
          </div>

          <div class="form-group">
            <label for="documentType">Document Type (Optional)</label>
            <select
              id="documentType"
              name="documentType"
              [(ngModel)]="documentType"
            >
              <option value="general">General</option>
              <option value="business">Business</option>
              <option value="academic">Academic</option>
              <option value="legal">Legal</option>
              <option value="creative">Creative</option>
            </select>
          </div>

          <div class="error" *ngIf="error">{{ error }}</div>
          <div class="success" *ngIf="success">{{ success }}</div>

          <button
            type="submit"
            class="btn btn-primary"
            [disabled]="generateForm.invalid || loading"
          >
            {{ loading ? 'Generating...' : 'Generate Document' }}
          </button>
        </form>
      </div>

      <div *ngIf="generatedDocument" class="card">
        <h2>{{ generatedDocument.title }}</h2>
        <div class="document-actions">
          <button class="btn btn-primary" (click)="downloadPDF(generatedDocument.id)">
            Download PDF
          </button>
          <button class="btn btn-secondary" (click)="viewHTML()">View HTML</button>
        </div>
        <div class="document-preview" [innerHTML]="generatedDocument.htmlContent"></div>
      </div>
    </div>
  `,
  styles: [`
    h1 {
      color: white;
      margin-bottom: 30px;
    }
    .document-actions {
      display: flex;
      gap: 10px;
      margin-bottom: 20px;
    }
    .document-preview {
      margin-top: 20px;
      padding: 20px;
      background: #f8f9fa;
      border-radius: 8px;
      max-height: 600px;
      overflow-y: auto;
    }
    .document-preview ::ng-deep h1,
    .document-preview ::ng-deep h2,
    .document-preview ::ng-deep h3 {
      color: #333;
      margin-top: 20px;
    }
    .document-preview ::ng-deep p {
      margin-bottom: 15px;
      line-height: 1.6;
    }
  `]
})
export class DocumentGeneratorComponent {
  prompt = '';
  documentType = 'general';
  loading = false;
  error = '';
  success = '';
  generatedDocument: any = null;

  constructor(
    private documentService: DocumentService,
    private router: Router
  ) {}

  onSubmit() {
    this.error = '';
    this.success = '';
    this.loading = true;
    this.generatedDocument = null;

    this.documentService.generateDocument({
      prompt: this.prompt,
      documentType: this.documentType
    }).subscribe({
      next: (response) => {
        this.generatedDocument = response.document;
        this.success = `Document generated! Usage: ${response.usageInfo.currentUsage}/${response.usageInfo.limit}`;
        this.loading = false;
      },
      error: (err) => {
        this.error = err.error?.message || 'Failed to generate document. Please try again.';
        this.loading = false;
      }
    });
  }

  downloadPDF(id: number) {
    this.documentService.downloadPDF(id).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${this.generatedDocument.title.replace(/[^a-z0-9]/gi, '_')}.pdf`;
        a.click();
        window.URL.revokeObjectURL(url);
      },
      error: (err) => {
        console.error('Error downloading PDF:', err);
        alert('Failed to download PDF');
      }
    });
  }

  viewHTML() {
    if (this.generatedDocument?.htmlContent) {
      const newWindow = window.open();
      if (newWindow) {
        newWindow.document.write(this.generatedDocument.htmlContent);
      }
    }
  }
}

