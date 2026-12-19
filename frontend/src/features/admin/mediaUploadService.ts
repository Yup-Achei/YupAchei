import { getAdminKey } from '@/features/admin/adminAuth'
import { uploadAdminMedia } from '@/services/adminCatalogService'

export const ALLOWED_IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024 // 5 MB

export class MediaUploadError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'MediaUploadError'
  }
}

export function validateImageFile(file: File): void {
  const allowed: readonly string[] = ALLOWED_IMAGE_MIME_TYPES
  if (!allowed.includes(file.type)) {
    throw new MediaUploadError('Formato inválido. Envie apenas JPG, PNG ou WebP.')
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    throw new MediaUploadError('Arquivo muito grande. O limite máximo é de 5 MB.')
  }
}

/**
 * Envia a imagem validada para `POST /api/admin/media` e retorna a URL persistida.
 */
export async function uploadAdminImage(file: File): Promise<string> {
  validateImageFile(file)
  const adminKey = getAdminKey()
  if (!adminKey) {
    throw new MediaUploadError('Sessão administrativa expirada. Entre novamente no painel.')
  }
  try {
    return await uploadAdminMedia(adminKey, file)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Falha ao enviar imagem para a API.'
    throw new MediaUploadError(message)
  }
}
