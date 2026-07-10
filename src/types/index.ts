export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Document {
  id: string;
  title: string;
  content: any; // TipTap JSON object structure
  ownerId: string;
  createdAt: string;
  updatedAt: string;
}

export interface DocumentListResponse {
  owned: Document[];
  shared: Document[];
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}
