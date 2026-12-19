import { useId, useRef, useState, type DragEvent } from 'react'
import { ImagePlus, Link2, Trash2, UploadCloud } from 'lucide-react'

import { adminButtonClassName, adminFieldClassName } from '@/features/admin/adminStyles'
import { uploadAdminImage } from '@/features/admin/mediaUploadService'

interface BaseProps {
  label: string
  hint?: string
}

interface SingleImageUploadProps extends BaseProps {
  multiple?: false
  value: string
  onChange: (nextValue: string) => void
}

interface MultipleImageUploadProps extends BaseProps {
  multiple: true
  values: string[]
  onChange: (nextValues: string[]) => void
}

type ImageUploadFieldProps = SingleImageUploadProps | MultipleImageUploadProps

export function ImageUploadField(props: ImageUploadFieldProps) {
  const inputId = useId()
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [urlInput, setUrlInput] = useState('')
  const [error, setError] = useState<string | null>(null)

  function handleAddUrl() {
    const trimmed = urlInput.trim()
    if (!trimmed) return
    if (!/^https?:\/\/|^\//i.test(trimmed)) {
      setError('Informe uma URL válida iniciando com http://, https:// ou /uploads/.')
      return
    }
    setError(null)
    if (props.multiple) {
      props.onChange([...props.values, trimmed])
    } else {
      props.onChange(trimmed)
    }
    setUrlInput('')
  }

  async function processFiles(files: FileList | null) {
    if (!files || files.length === 0) return
    setError(null)
    setIsUploading(true)

    try {
      if (props.multiple) {
        const uploaded = await Promise.all(Array.from(files).map((file) => uploadAdminImage(file)))
        props.onChange([...props.values, ...uploaded])
      } else {
        const uploadedUrl = await uploadAdminImage(files[0])
        props.onChange(uploadedUrl)
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao processar imagem.'
      setError(message)
    } finally {
      setIsUploading(false)
      if (inputRef.current) {
        inputRef.current.value = ''
      }
    }
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    setIsDragging(false)
    void processFiles(event.dataTransfer.files)
  }

  const previews = props.multiple ? props.values : props.value ? [props.value] : []

  function handleRemove(index: number) {
    if (props.multiple) {
      props.onChange(props.values.filter((_, i) => i !== index))
    } else {
      props.onChange('')
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={inputId} className="text-sm font-semibold text-gray-800">
          {props.label}
        </label>
        {props.hint && <span className="text-xs text-gray-500">{props.hint}</span>}
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault()
          setIsDragging(true)
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed p-5 text-center transition-colors ${
          isDragging
            ? 'border-brand bg-brand-light/60'
            : 'border-gray-200 bg-gray-50 hover:border-brand/50'
        }`}
      >
        <UploadCloud className="size-6 text-brand" aria-hidden="true" />
        <p className="text-xs text-gray-600">
          Arraste {props.multiple ? 'as imagens' : 'a imagem'} aqui ou{' '}
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="font-bold text-brand underline underline-offset-2 hover:text-brand-hover"
          >
            selecione do dispositivo
          </button>
        </p>
        <p className="text-[11px] text-gray-400">JPG, PNG ou WebP até 5 MB</p>

        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple={Boolean(props.multiple)}
          onChange={(e) => void processFiles(e.target.files)}
          className="sr-only"
        />
      </div>

      <div className="flex items-center gap-2">
        <label className="relative flex flex-1 items-center">
          <Link2 className="pointer-events-none absolute left-3 size-3.5 text-gray-400" aria-hidden="true" />
          <input
            type="url"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="Ou cole a URL da imagem (https://...)"
            aria-label={`URL de ${props.label}`}
            className={`${adminFieldClassName} pl-8`}
          />
        </label>
        <button
          type="button"
          onClick={handleAddUrl}
          className={adminButtonClassName({ variant: 'outline', size: 'sm' })}
        >
          Adicionar URL
        </button>
      </div>

      {isUploading && (
        <p className="text-xs font-medium text-brand">Processando imagem...</p>
      )}

      {error && (
        <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
          {error}
        </p>
      )}

      {previews.length > 0 ? (
        <div className="mt-1 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {previews.map((src, index) => (
            <div
              key={`${src.slice(0, 32)}-${index}`}
              className="group relative overflow-hidden rounded-xl border border-gray-200 bg-white"
            >
              <img
                src={src}
                alt={`${props.label} ${index + 1}`}
                className="aspect-video w-full object-cover"
              />
              <button
                type="button"
                onClick={() => handleRemove(index)}
                aria-label={`Remover ${props.label} ${index + 1}`}
                className="absolute top-1.5 right-1.5 flex size-7 items-center justify-center rounded-full bg-black/65 text-white transition-colors hover:bg-red-600"
              >
                <Trash2 className="size-3.5" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex items-center gap-2 text-xs text-gray-400">
          <ImagePlus className="size-4" aria-hidden="true" />
          <span>Nenhuma imagem selecionada ainda.</span>
        </div>
      )}
    </div>
  )
}
