import { Badge } from '@/components/ui/badge';
import type { DonationStatus, PaymentStatus, UserStatus, Role } from '@/types';

const donation: Record<DonationStatus, { tone: 'amber' | 'blue' | 'green' | 'red'; label: string }> = {
  pending: { tone: 'amber', label: 'Pending' },
  inprogress: { tone: 'blue', label: 'In progress' },
  done: { tone: 'green', label: 'Done' },
  canceled: { tone: 'red', label: 'Canceled' },
};
const payment: Record<PaymentStatus, { tone: 'amber' | 'green' | 'red' | 'gray'; label: string }> = {
  pending: { tone: 'amber', label: 'Pending' },
  success: { tone: 'green', label: 'Success' },
  failed: { tone: 'red', label: 'Failed' },
  canceled: { tone: 'gray', label: 'Canceled' },
};

export const DonationStatusBadge = ({ status }: { status: DonationStatus }) => <Badge tone={donation[status].tone}>{donation[status].label}</Badge>;
export const PaymentStatusBadge = ({ status }: { status: PaymentStatus }) => <Badge tone={payment[status].tone}>{payment[status].label}</Badge>;
export const UserStatusBadge = ({ status }: { status: UserStatus }) => <Badge tone={status === 'active' ? 'green' : 'red'}>{status === 'active' ? 'Active' : 'Blocked'}</Badge>;
export const RoleBadge = ({ role }: { role: Role }) => (
  <Badge tone={role === 'admin' ? 'red' : role === 'volunteer' ? 'blue' : 'gray'}>{role[0].toUpperCase() + role.slice(1)}</Badge>
);
export const BloodBadge = ({ group }: { group: string }) => (
  <span className="inline-flex h-7 min-w-[2.5rem] items-center justify-center rounded-full bg-brand-800 px-2 text-xs font-bold text-white">{group}</span>
);
