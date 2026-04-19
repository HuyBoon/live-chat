export interface User {
  _id: string;
  username: string;
  email: string;
  bio?: string;
  avatar?: string;
  status?: string;
  role?: 'user' | 'admin';
}

export interface AuthResponse {
  access_token: string;
  user: User;
}

export interface LoginCredentials {
  username?: string;
  password?: string;
}

export interface RegisterCredentials {
  username?: string;
  email?: string;
  password?: string;
}
