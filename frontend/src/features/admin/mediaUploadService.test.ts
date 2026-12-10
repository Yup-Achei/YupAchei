import { describe, expect, it } from 'vitest'

import {
  MAX_IMAGE_SIZE_BYTES,
  MediaUploadError,
  uploadAdminImage,
  validateImageFile,
} from '@/features/admin/mediaUploadService'

describe('mediaUploadService', () => {
  it('rejeita formatos não permitidos', () => {
    const file = new File(['conteudo'], 'documento.pdf', { type: 'application/pdf' })
    expect(() => validateImageFile(file)).toThrowError(MediaUploadError)
  })

  it('rejeita arquivos maiores que 5 MB', () => {
    const largeBuffer = new Uint8Array(MAX_IMAGE_SIZE_BYTES + 1)
    const file = new File([largeBuffer], 'foto.jpg', { type: 'image/jpeg' })
    expect(() => validateImageFile(file)).toThrowError('Arquivo muito grande. O limite máximo é de 5 MB.')
  })

  it('gera Data URL para imagem válida', async () => {
    const file = new File(['img-bytes'], 'capa.webp', { type: 'image/webp' })
    const url = await uploadAdminImage(file)
    expect(url.startsWith('data:image/webp;base64,')).toBe(true)
  })
})
