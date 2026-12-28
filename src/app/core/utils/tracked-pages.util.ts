/**
 * Pages no outside tool is ever told about: every event carries the page address, and these addresses belong to the
 * staff, to one customer's account or order, or can hold a password-reset token.
 */
const UNTRACKED_PREFIXES = ['/admin', '/auth', '/me', '/checkout/success', '/403'];

export function isUntrackedPath(path: string): boolean {
  return UNTRACKED_PREFIXES.some((prefix) => path === prefix || path.startsWith(prefix + '/'));
}

/**
 * What counts as one page: filters, sorting and paging only change the query string, a different category is a new
 * page. The same key twice in a row is the same page.
 */
export function trackedPageKey(url: string): string {
  const [path, query = ''] = url.split('#')[0].split('?');
  return `${path}|${new URLSearchParams(query).get('categoryId') ?? ''}`;
}
