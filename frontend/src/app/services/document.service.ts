import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Document, DocumentGenerationRequest, DocumentGenerationResponse } from '../models/document.model';

@Injectable({
  providedIn: 'root'
})
export class DocumentService {
  private apiUrl = 'http://localhost:3000/api';

  constructor(private http: HttpClient) {}

  generateDocument(request: DocumentGenerationRequest): Observable<DocumentGenerationResponse> {
    return this.http.post<DocumentGenerationResponse>(`${this.apiUrl}/documents/generate`, request);
  }

  getDocuments(): Observable<{ documents: Document[] }> {
    return this.http.get<{ documents: Document[] }>(`${this.apiUrl}/documents`);
  }

  getDocument(id: number): Observable<{ document: Document }> {
    return this.http.get<{ document: Document }>(`${this.apiUrl}/documents/${id}`);
  }

  deleteDocument(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/documents/${id}`);
  }

  downloadPDF(id: number): Observable<Blob> {
    return this.http.post(`${this.apiUrl}/documents/${id}/pdf`, {}, {
      responseType: 'blob'
    });
  }
}

