export function formatMinutes(totalMinutes: number): string {
  if (totalMinutes <= 0) return '0m';
  const hours = Math.floor(totalMinutes / 60);
  const mins = Math.round(totalMinutes % 60);
  if (hours === 0) return `${mins}m`;
  if (mins === 0) return `${hours.toLocaleString()}h`;
  return `${hours.toLocaleString()}h ${mins}m`;
}

export function formatHoursCompact(totalMinutes: number): string {
  const hours = totalMinutes / 60;
  if (hours >= 100) return `${Math.round(hours).toLocaleString()} hrs`;
  if (hours >= 10) return `${hours.toFixed(1)} hrs`;
  return `${hours.toFixed(1)} hrs`;
}

export function formatDays(totalMinutes: number): string {
  const days = totalMinutes / (60 * 24);
  if (days < 1) return `${(totalMinutes / 60).toFixed(1)} hrs`;
  return `${days.toFixed(1)} days`;
}

export function formatPercent(done: number, total: number): number {
  if (total <= 0) return 0;
  return Math.min(100, Math.round((done / total) * 1000) / 10);
}

export function formatDateShort(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

export function addDaysFormatted(days: number): string {
  const target = new Date();
  target.setDate(target.getDate() + Math.ceil(days));
  return target.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

export function downloadTextFile(filename: string, content: string, mimeType: string): void {
  const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, '_');
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = safeName;
  link.rel = 'noopener noreferrer';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  // Delay revoke slightly so Safari/Firefox finish starting the download
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
