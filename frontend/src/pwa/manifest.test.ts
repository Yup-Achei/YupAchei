import { describe, expect, it } from 'vitest'

import indexHtml from '../../index.html?raw'
import icon192 from '../../public/icons/icon-192.png?inline'
import icon512 from '../../public/icons/icon-512.png?inline'
import manifestText from '../../public/manifest.webmanifest?raw'

const PNG_DATA_URL = /^data:image\/png;base64,iVBORw0KGgo/

describe('manifesto do PWA', () => {
  it('declara o app instalável com os ícones oficiais', () => {
    const manifest = JSON.parse(manifestText) as {
      name: string
      short_name: string
      start_url: string
      display: string
      theme_color: string
      icons: { src: string; sizes: string; type: string }[]
    }

    expect(manifest).toMatchObject({
      name: 'YupAchei',
      short_name: 'YupAchei',
      start_url: '/',
      display: 'standalone',
      theme_color: '#863bff',
    })
    expect(manifest.icons).toEqual([
      {
        src: '/icons/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
    ])
    expect(indexHtml).toContain('href="/manifest.webmanifest"')
    expect(icon192).toMatch(PNG_DATA_URL)
    expect(icon512).toMatch(PNG_DATA_URL)
  })
})
