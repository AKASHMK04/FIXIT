const STATUS_CONFIG = {
  Pending: {
    pill: 'bg-amber-50 text-[#D97706] border-amber-200',
    dot: 'bg-[#D97706]',
  },
  Accepted: {
    pill: 'bg-[#EEF2FF] text-[#4F46E5] border-[#E0E7FF]',
    dot: 'bg-[#4F46E5]',
  },
  'In Progress': {
    pill: 'bg-sky-50 text-[#0284C7] border-sky-200',
    dot: 'bg-[#0284C7]',
  },
  Completed: {
    pill: 'bg-emerald-50 text-[#16A34A] border-emerald-200',
    dot: 'bg-[#16A34A]',
  },
  Approved: {
    pill: 'bg-emerald-50 text-[#16A34A] border-emerald-200',
    dot: 'bg-[#16A34A]',
  },
  Rejected: {
    pill: 'bg-red-50 text-[#DC2626] border-red-200',
    dot: 'bg-[#DC2626]',
  },
  Cancelled: {
    pill: 'bg-[#F1F5F9] text-[#475569] border-[#E2E8F0]',
    dot: 'bg-[#64748B]',
  },
};

const StatusBadge = ({ status }) => {
  const cfg = STATUS_CONFIG[status] || {
    pill: 'bg-[#F1F5F9] text-[#475569] border-[#E2E8F0]',
    dot: 'bg-[#64748B]',
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border whitespace-nowrap ${cfg.pill}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} aria-hidden="true" />
      {status}
    </span>
  );
};

export default StatusBadge;
