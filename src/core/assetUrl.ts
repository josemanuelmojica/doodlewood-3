export function assetUrl(relativePath: string): string {
  const rawBase =
    (typeof import.meta !== 'undefined' &&
      (import.meta as unknown as { env?: { BASE_URL?: string } }).env?.BASE_URL) ||
    '/';
  const base = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;
  const clean = relativePath.replace(/^\/+/, '');
  return `${base}${clean}`;
}
