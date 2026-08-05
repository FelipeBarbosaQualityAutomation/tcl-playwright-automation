/**
 * Generic utilities (non-test-specific).
 */

export function stripTrailingSlash(url) {
  return String(url || '').replace(/\/$/, '');
}
