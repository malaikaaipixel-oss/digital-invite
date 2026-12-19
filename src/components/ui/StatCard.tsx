interface StatCardProps {
  label: string;
  value: number;
  color?: 'default' | 'success' | 'danger' | 'muted';
}

export function StatCard({ label, value, color = 'default' }: StatCardProps) {
  const colorClass = {
    default: 'text-ink',
    success: 'text-success',
    danger: 'text-danger',
    muted: 'text-muted',
  }[color];

  return (
    <div className="card text-center">
      <div className={`text-3xl font-bold ${colorClass}`}>{value}</div>
      <div className="mt-1 text-xs font-medium text-muted uppercase tracking-wider">{label}</div>
    </div>
  );
}
