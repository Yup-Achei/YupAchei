export function registerServiceWorker(prod = import.meta.env.PROD): void {
  if (!prod || !('serviceWorker' in navigator)) return

  void navigator.serviceWorker.register('/sw.js')
}
