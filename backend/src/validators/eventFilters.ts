export function parseEventFilters(query: Record<string, unknown>) {
  const { name, venue, category, from, to, minPrice, maxPrice } = query;
  return {
    name: typeof name === 'string' ? name : undefined,
    venue: typeof venue === 'string' ? venue : undefined,
    category: typeof category === 'string' ? category : undefined,
    from: typeof from === 'string' ? new Date(from) : undefined,
    to: typeof to === 'string' ? new Date(to) : undefined,
    minPrice: typeof minPrice === 'string' ? Number(minPrice) : undefined,
    maxPrice: typeof maxPrice === 'string' ? Number(maxPrice) : undefined,
  };
}
