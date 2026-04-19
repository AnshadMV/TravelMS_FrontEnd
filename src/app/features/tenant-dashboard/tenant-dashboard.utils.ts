export function formatCurrency(value: number | null | undefined): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0
  }).format(Number(value || 0));
}

export function formatNumber(value: number | null | undefined): string {
  return new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 0
  }).format(Number(value || 0));
}

export function formatCompactNumber(value: number | null | undefined): string {
  return new Intl.NumberFormat('en-US', {
    notation: 'compact',
    maximumFractionDigits: 1
  }).format(Number(value || 0));
}

export function formatDate(value: string | Date | null | undefined, options?: Intl.DateTimeFormatOptions): string {
  if (!value) {
    return 'Not available';
  }

  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    return 'Not available';
  }

  return new Intl.DateTimeFormat('en-US', options || {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  }).format(date);
}

export function formatRelativeDate(value: string | Date | null | undefined): string {
  if (!value) {
    return 'No activity';
  }

  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    return 'No activity';
  }

  const diff = Date.now() - date.getTime();
  const minutes = Math.round(diff / 60000);
  if (minutes < 60) {
    return `${Math.max(minutes, 1)} min ago`;
  }

  const hours = Math.round(minutes / 60);
  if (hours < 24) {
    return `${hours} hr ago`;
  }

  const days = Math.round(hours / 24);
  if (days < 30) {
    return `${days} day${days === 1 ? '' : 's'} ago`;
  }

  return formatDate(date);
}

export function maskEmail(value: string | null | undefined): string {
  if (!value || !value.includes('@')) {
    return 'email unavailable';
  }

  const [name, domain] = value.split('@');
  const head = name.slice(0, 2);
  return `${head}${'*'.repeat(Math.max(name.length - 2, 1))}@${domain}`;
}

export function toInitials(value: string | null | undefined): string {
  if (!value) {
    return 'T';
  }

  const parts = value.split(/\s+/).filter(Boolean).slice(0, 2);
  return parts.map(part => part.charAt(0).toUpperCase()).join('') || 'T';
}

export function trimText(value: string | null | undefined, max = 120): string {
  if (!value) {
    return '';
  }

  if (value.length <= max) {
    return value;
  }

  return `${value.slice(0, max).trim()}...`;
}

export function buildMonthlySeries<T>(
  items: T[],
  dateAccessor: (item: T) => string | null | undefined,
  valueAccessor: (item: T) => number,
  monthCount = 7
): { labels: string[]; values: number[] } {
  const monthLabels: string[] = [];
  const monthMap = new Map<string, number>();
  const cursor = new Date();
  cursor.setDate(1);
  cursor.setHours(0, 0, 0, 0);

  for (let index = monthCount - 1; index >= 0; index -= 1) {
    const date = new Date(cursor.getFullYear(), cursor.getMonth() - index, 1);
    const key = `${date.getFullYear()}-${date.getMonth()}`;
    monthMap.set(key, 0);
    monthLabels.push(date.toLocaleString('en-US', { month: 'short' }));
  }

  items.forEach(item => {
    const rawDate = dateAccessor(item);
    if (!rawDate) {
      return;
    }

    const date = new Date(rawDate);
    if (Number.isNaN(date.getTime())) {
      return;
    }

    const key = `${date.getFullYear()}-${date.getMonth()}`;
    if (!monthMap.has(key)) {
      return;
    }

    monthMap.set(key, (monthMap.get(key) || 0) + Number(valueAccessor(item) || 0));
  });

  return {
    labels: monthLabels,
    values: Array.from(monthMap.values())
  };
}

export function patternSeed(value: string | null | undefined): number {
  const normalized = value || 'travelms';
  return Array.from(normalized).reduce((total, character) => total + character.charCodeAt(0), 0);
}

export function percentage(part: number, total: number): string {
  if (!total) {
    return '0%';
  }

  return `${Math.round((part / total) * 100)}%`;
}

export function clamp(value: number, min = 0, max = 100): number {
  return Math.min(Math.max(value, min), max);
}
