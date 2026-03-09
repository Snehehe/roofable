import { cn } from '@/lib/utils';
import type { QuoteStatus, OrderStatus } from '@roofable/shared';

type Status = QuoteStatus | OrderStatus;

const statusConfig: Record<Status, { label: string; className: string }> = {
  pending:         { label: 'Pending',         className: 'bg-yellow-100 text-yellow-800' },
  responded:       { label: 'Responded',        className: 'bg-blue-100 text-blue-800' },
  accepted:        { label: 'Accepted',         className: 'bg-green-100 text-green-800' },
  rejected:        { label: 'Rejected',         className: 'bg-red-100 text-red-800' },
  expired:         { label: 'Expired',          className: 'bg-gray-100 text-gray-600' },
  pending_payment: { label: 'Pending Payment',  className: 'bg-orange-100 text-orange-800' },
  paid:            { label: 'Paid',             className: 'bg-green-100 text-green-800' },
  processing:      { label: 'Processing',       className: 'bg-blue-100 text-blue-800' },
  shipped:         { label: 'Shipped',          className: 'bg-purple-100 text-purple-800' },
  delivered:       { label: 'Delivered',        className: 'bg-green-100 text-green-800' },
  cancelled:       { label: 'Cancelled',        className: 'bg-red-100 text-red-800' },
  refunded:        { label: 'Refunded',         className: 'bg-gray-100 text-gray-600' },
};

export function StatusBadge({ status }: { status: Status }) {
  const config = statusConfig[status];
  return (
    <span className={cn('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium', config.className)}>
      {config.label}
    </span>
  );
}
