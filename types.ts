export enum UserRole {
  CLIENT = 'CLIENT',
  STAFF = 'STAFF',
  ADMIN = 'ADMIN',
}

export enum BookingStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  CANCELLED = 'CANCELLED',
  COMPLETED = 'COMPLETED',
}

export enum CarType {
  SEDAN = 'SEDAN',
  SUV = 'SUV',
  LUXURY = 'LUXURY',
  SPORTS = 'SPORTS',
  VAN = 'VAN',
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  password?: string; // For mock auth
  licenseNumber?: string;
}

export interface Car {
  id: string;
  make: string;
  model: string;
  year: number;
  type: CarType;
  pricePerDay: number;
  imageUrl: string;
  isAvailable: boolean;
  description: string;
}

export interface Booking {
  id: string;
  userId: string;
  carId: string;
  startDate: string;
  endDate: string;
  status: BookingStatus;
  totalCost: number;
  createdAt: string;
  remarks?: string[]; // Staff/Admin remarks
}

export interface Invoice {
  id: string;
  bookingId: string;
  amount: number;
  damageCharges: number;
  lateFees: number;
  isPaid: boolean;
  generatedAt: string;
}
