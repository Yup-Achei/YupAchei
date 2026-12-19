import { beforeEach, describe, expect, it, vi } from 'vitest'

import { lockAdmin, setAdminSessionKey } from '@/features/admin/adminAuth'
import {
  MAX_IMAGE_SIZE_BYTES,
  MediaUploadError,
  uploadAdminImage,
  validateImageFile,
} from '@/features/admin/mediaUploadService'
import * as adminCatalogService from '@/services/adminCatalogService'

describe('mediaUploadService', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    lockAdmin()
  })

  it('rejeita formatos não permitidos', () => {
    const file = new File(['conteudo'], 'documento.pdf', { type: 'application/pdf' })
    expect(() => validateImageFile(file)).toThrowError(MediaUploadError)
  })

  it('rejeita arquivos maiores que 5 MB', () => {
    const largeBuffer = new Uint8Array(MAX_IMAGE_SIZE_BYTES + 1)
    const file = new File([largeBuffer], 'foto.jpg', { type: 'image/jpeg' })
    expect(() => validateImageFile(file)).toThrowError('Arquivo muito grande. O limite máximo é de 5 MB.')
  })

  it('envia imagem válida para a API e retorna a URL persistida', async () => {
    setAdminSessionKey('yup-admin-dev')
    const uploadSpy = vi
      .spyOn(adminCatalogService, 'uploadAdminMedia')
      .mockResolvedValueOnce('http://localhost:5244/uploads/capa.webp')

    const file = new File(['img-bytes'], 'capa.webp', { type: 'image/webp' })
    const url = await uploadAdminImage(file)

    expect(uploadSpy).toHaveBeenCalledWith('yup-admin-dev', file)
    expect(url).toBe('http://localhost:5244/uploads/capa.webp')
  })
})
