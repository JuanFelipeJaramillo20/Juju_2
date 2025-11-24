export interface User {
  id: number;
  email: string;
  passwordHash: string;
  fullName: string;
  isVerified: boolean;
  createdAt: Date;
}
