import { api } from '@/lib/api';
import type {
  ApiResponse, ChatMessage, DashboardStats, DonationRequest, DonationStatus, Donor, FundingRecord,
  PublicDonationRequest, PublicStats, Role, User, UserStatus,
} from '@/types';

type Params = Record<string, string | number | undefined>;
const clean = (p?: Params) => Object.fromEntries(Object.entries(p ?? {}).filter(([, v]) => v !== undefined && v !== ''));
const get = async <T>(url: string, params?: Params) => (await api.get<ApiResponse<T>>(url, { params: clean(params) })).data;

export const sessionService = {
  /** Exchanges a Better Auth session (cookie, or Bearer session token when cookies are blocked) for an API JWT. */
  token: async (sessionToken?: string) =>
    (
      await api.post<ApiResponse<{ token: string; user: User }>>(
        '/session/token',
        undefined,
        sessionToken ? { headers: { Authorization: `Bearer ${sessionToken}` } } : undefined,
      )
    ).data.data,
};

export const userService = {
  me: async () => (await get<User>('/users/me')).data,
  updateMe: async (body: Pick<User, 'name' | 'bloodGroup' | 'district' | 'upazila'> & { image?: string | null }) =>
    (await api.patch<ApiResponse<User>>('/users/me', body)).data.data,
  list: (p: { page: number; limit: number; status?: UserStatus; q?: string }) => get<User[]>('/users', p),
  setStatus: async (id: string, status: UserStatus) => (await api.patch<ApiResponse<User>>(`/users/${id}/status`, { status })).data,
  setRole: async (id: string, role: Role) => (await api.patch<ApiResponse<User>>(`/users/${id}/role`, { role })).data,
  searchDonors: (p: { page: number; limit: number; bloodGroup?: string; district?: string; upazila?: string }) => get<Donor[]>('/donors/search', p),
};

export type DonationInput = Omit<
  DonationRequest,
  'id' | 'requester' | 'requesterName' | 'requesterEmail' | 'donationStatus' | 'donor' | 'donorName' | 'donorEmail' | 'createdAt' | 'updatedAt'
>;

export const donationService = {
  create: async (body: DonationInput) => (await api.post<ApiResponse<DonationRequest>>('/donations', body)).data,
  listPublic: (p: { page: number; limit: number }) => get<PublicDonationRequest[]>('/donations/public', p),
  listMine: (p: { page: number; limit: number; status?: DonationStatus }) => get<DonationRequest[]>('/donations/my', p),
  listAll: (p: { page: number; limit: number; status?: DonationStatus }) => get<DonationRequest[]>('/donations', p),
  getOne: async (id: string) => (await get<DonationRequest>(`/donations/${id}`)).data,
  update: async (id: string, body: DonationInput) => (await api.patch<ApiResponse<DonationRequest>>(`/donations/${id}`, body)).data,
  remove: async (id: string) => (await api.delete<ApiResponse<null>>(`/donations/${id}`)).data,
  setStatus: async (id: string, status: DonationStatus) => (await api.patch<ApiResponse<DonationRequest>>(`/donations/${id}/status`, { status })).data,
  respond: async (id: string) => (await api.post<ApiResponse<DonationRequest>>(`/donations/${id}/respond`)).data,
};

export interface PaymentResult {
  transactionId: string;
  amount: number;
  currency: string;
  paymentStatus: 'pending' | 'success' | 'failed' | 'canceled';
}

export const fundingService = {
  list: (p: { page: number; limit: number }) => get<FundingRecord[]>('/funding', p),
  stats: async () => (await get<{ totalAmount: number; count: number; currency: string }>('/funding/stats')).data,
  initiate: async (amount: number) =>
    (await api.post<ApiResponse<{ gatewayUrl: string; transactionId: string }>>('/payments/initiate', { amount })).data.data,
  status: async (tranId: string) => (await get<PaymentResult>(`/payments/status/${encodeURIComponent(tranId)}`)).data,
  /** Asks the backend to re-verify the Stripe Checkout Session, then returns the stored status. */
  confirm: async (transactionId: string) => (await api.post<ApiResponse<PaymentResult>>('/payments/confirm', { transactionId })).data.data,
  cancel: async (transactionId: string) => (await api.post<ApiResponse<PaymentResult>>('/payments/cancel', { transactionId })).data.data,
};

export const statsService = {
  dashboard: async () => (await get<DashboardStats>('/stats/dashboard')).data,
  mine: async () => (await get<{ total: number; byStatus: Record<DonationStatus, number> }>('/stats/me')).data,
  public: async () => (await get<PublicStats>('/stats/public')).data,
};

export const chatbotService = {
  send: async (messages: ChatMessage[]) => (await api.post<ApiResponse<{ reply: string }>>('/chatbot/message', { messages })).data.data.reply,
};

export const contactService = {
  send: async (body: { name: string; email: string; subject: string; message: string }) =>
    (await api.post<ApiResponse<null>>('/contact', body)).data,
};

export const uploadService = {
  avatar: async (file: File) => {
    const form = new FormData();
    form.append('image', file);
    return (await api.post<ApiResponse<{ url: string }>>('/uploads/avatar', form)).data.data.url;
  },
};
