import { useEffect } from 'react'

const BASE_TITLE = 'YupAchei'
const HOME_TITLE = `${BASE_TITLE} | Lugares e eventos em Porto Velho`

/**
 * Define o título da aba para a página atual.
 * Sem argumento, usa o título padrão (Home). Com argumento: "Bares | YupAchei".
 */
export function useDocumentTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} | ${BASE_TITLE}` : HOME_TITLE
  }, [title])
}
