export const ADMIN_CACHE_KEY = 'jaf-admin-cache-v2'

export function clearAdminCache() {
  try {
    localStorage.removeItem(ADMIN_CACHE_KEY)
  } catch {
    return
  }
}
