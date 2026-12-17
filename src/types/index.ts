export type Role = 'admin' | 'volunteer' | 'donor';
export type UserStatus = 'active' | 'blocked';
export type DonationStatus = 'pending' | 'inprogress' | 'done' | 'canceled';
export type PaymentStatus = 'pending' | 'success' | 'failed' | 'canceled';

export interface User {
  id: string;
  name: string;
  email: string;
  image: string | null;
  bloodGroup: string;
  district: string;
  upazila: string;
  role: Role;
  status: UserStatus;
  createdAt: string;
}

export interface Donor {
  id: string;
  name: string;
  email: string;
  image: string | null;
  bloodGroup: string;
  district: string;
  upazila: string;
}

export interface DonationRequest {
  id: string;
  requester: string;
  requesterName: string;
  requesterEmail: string;
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  hospitalName: string;
  fullAddress: string;
  bloodGroup: string;
  donationDate: string;
  donationTime: string;
  requestMessage: string;
  donationStatus: DonationStatus;
  donor: string | null;
  donorName: string | null;
  donorEmail: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PublicDonationRequest {
  id: string;
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  bloodGroup: string;
  donationDate: string;
  donationTime: string;
  donationStatus: DonationStatus;
}

export interface FundingRecord {
  id: string;
  userName: string;
  amount: number;
  currency: string;
  transactionId: string;
  paymentStatus: PaymentStatus;
  isDemo: boolean;
  date: string;
}

export interface PageMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: PageMeta;
}

export interface DashboardStats {
  totalUsers: number;
  totalRequests: number;
  totalFunding: number;
  fundingCount: number;
  currency: string;
  byStatus: Record<DonationStatus, number>;
  byBloodGroup: { group: string; count: number }[];
  monthly: { month: string; requests: number; funding: number }[];
}

export interface PublicStats {
  totalDonors: number;
  totalRequests: number;
  completedDonations: number;
  pendingRequests: number;
  totalFunding: number;
  currency: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}
