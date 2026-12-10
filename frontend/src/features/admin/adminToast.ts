const TOAST_EVENT = 'yupachei:admin-toast'

export interface AdminToastPayload {
  message: string
}

export function showAdminToast(message: string): void {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent<AdminToastPayload>(TOAST_EVENT, { detail: { message } }))
}

export function subscribeAdminToast(listener: (payload: AdminToastPayload) => void): () => void {
  const handler = (event: Event) => {
    const customEvent = event as CustomEvent<AdminToastPayload>
    if (customEvent.detail?.message) {
      listener(customEvent.detail)
    }
  }
  window.addEventListener(TOAST_EVENT, handler)
  return () => window.removeEventListener(TOAST_EVENT, handler)
}
