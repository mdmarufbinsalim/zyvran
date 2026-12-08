import type { Paginated } from '@zyvran/contracts';

export function paginate<T>(items: T[], { page, limit }: { page: number; limit: number }): Paginated<T> {
  const total = items.length;
  const start = (page - 1) * limit;
  return {
    items: items.slice(start, start + limit),
    page,
    limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}
