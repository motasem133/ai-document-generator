export interface Document {
  id: number;
  title: string;
  content: string;
  htmlContent: string;
  pdfUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DocumentGenerationRequest {
  prompt: string;
  documentType?: string;
}

export interface DocumentGenerationResponse {
  document: Document;
  usageInfo: {
    currentUsage: number;
    limit: number;
    remaining: number;
  };
}

