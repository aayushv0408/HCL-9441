export function formatSalary(
  min: number | null,
  max: number | null,
  currency: string
): string {
  if (min == null && max == null) return 'Salary not disclosed';
  const cur = currency || 'INR';
  const fmt = (n: number) => n.toLocaleString('en-IN');
  if (min != null && max != null) return `${cur} ${fmt(min)} – ${fmt(max)}`;
  if (min != null) return `From ${cur} ${fmt(min)}`;
  return `Up to ${cur} ${fmt(max!)}`;
}

export function formatNoticePeriod(days: number | null): string {
  if (days == null) return 'Flexible notice period';
  if (days === 0) return 'Immediate joiner';
  return `Max ${days} days notice`;
}

export function formatDate(iso: string | null): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}
