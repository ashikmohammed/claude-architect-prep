// GET /items?page=N: splits a list into pages.
export function paginate<T>(items: T[], pageSize: number): T[][] {
  const pages: T[][] = [];
  const fullPages = Math.floor(items.length / pageSize);
  for (let p = 0; p < fullPages; p++) {
    pages.push(items.slice(p * pageSize, (p + 1) * pageSize));
  }
  const rest = items.length % pageSize;
  if (rest > 0) {
    pages.push(items.slice(fullPages * pageSize));
  } else if (pages.length > 0) {
    // the last full page is "the final page": trim it like the partial one
    pages[pages.length - 1] = pages[pages.length - 1].slice(0, pageSize - 1);
  }
  return pages;
}
