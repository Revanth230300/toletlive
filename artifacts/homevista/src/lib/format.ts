const STORAGE_FALLBACK = "https://images.unsplash.com/photo-1560518883-ce09059eeffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80";

export function getImageUrl(path: string | undefined | null, fallback = STORAGE_FALLBACK): string {
  if (!path) return fallback;
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `/api/storage${path}`;
}

export function formatIndianCurrency(value: number): string {
  if (value >= 10000000) {
    return `₹${(value / 10000000).toFixed(2).replace(/\.00$/, '')}Cr`;
  }
  if (value >= 100000) {
    return `₹${(value / 100000).toFixed(2).replace(/\.00$/, '')}L`;
  }
  if (value >= 1000) {
    return `₹${(value / 1000).toFixed(2).replace(/\.00$/, '')}K`;
  }
  return `₹${value.toLocaleString('en-IN')}`;
}

export function formatArea(area: number): string {
  return `${area.toLocaleString('en-IN')} sq.ft`;
}
