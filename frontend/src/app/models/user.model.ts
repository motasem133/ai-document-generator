export interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  createdAt?: string;
}

export interface AuthResponse {
  token: string;
  user: User;
  message: string;
}

