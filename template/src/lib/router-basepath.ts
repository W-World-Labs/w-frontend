export function getRouterBasepath(baseUrl: string): string {
  const path = baseUrl.replace(/^\/+|\/+$/g, '');

  return path ? `/${path}` : '/';
}
