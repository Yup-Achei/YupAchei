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

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result)
      } else {
        reject(new MediaUploadError('Não foi possível ler a imagem selecionada.'))
      }
    }
    reader.onerror = () => reject(new MediaUploadError('Falha ao ler o arquivo de imagem.'))
    reader.readAsDataURL(file)
  })
}

/**
 * Serviço abstrato de upload de imagens do módulo administrativo (KAN-75).
 * No modo frontend-first, gera uma Data URL local para preview e persistência
 * provisória. Na integração (KAN-79), basta substituir pelo upload para API/Storage.
 */
export async function uploadAdminImage(file: File): Promise<string> {
  validateImageFile(file)
  return readFileAsDataUrl(file)
}
