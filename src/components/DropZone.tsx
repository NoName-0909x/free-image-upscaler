import { useRef, useState, useCallback } from 'react'
import type { ImageFile } from '../types'

interface DropZoneProps {
  onImageSelected: (imageFile: ImageFile) => void
  disabled: boolean
}

function loadImageDimensions(url: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight })
    img.onerror = reject
    img.src = url
  })
}

export function DropZone({ onImageSelected, disabled }: DropZoneProps) {
  const [isDragging, setIsDragging] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const processFile = useCallback(async (file: File) => {
    if (!file.type.startsWith('image/')) return
    const objectUrl = URL.createObjectURL(file)
    const { width, height } = await loadImageDimensions(objectUrl)
    onImageSelected({ file, objectUrl, width, height })
  }, [onImageSelected])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    if (disabled) return
    const file = e.dataTransfer.files[0]
    if (file) processFile(file)
  }, [disabled, processFile])

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    if (!disabled) setIsDragging(true)
  }, [disabled])

  const handleDragLeave = useCallback(() => {
    setIsDragging(false)
  }, [])

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) processFile(file)
    e.target.value = ''
  }, [processFile])

  return (
    <div
      onClick={() => !disabled && inputRef.current?.click()}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      className={[
        'w-full min-h-[200px] sm:min-h-[260px] rounded-2xl border-2 border-dashed',
        'flex flex-col items-center justify-center gap-3 cursor-pointer',
        'transition-colors duration-200 select-none',
        isDragging
          ? 'border-indigo-400 bg-indigo-950/40'
          : 'border-gray-600 bg-gray-900/50 hover:border-gray-400 hover:bg-gray-900',
        disabled ? 'opacity-50 cursor-not-allowed' : '',
      ].join(' ')}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleInputChange}
        disabled={disabled}
      />
      <div className="text-5xl">🖼️</div>
      <p className="text-gray-300 text-base sm:text-lg font-medium text-center px-4">
        画像をドラッグ＆ドロップ
      </p>
      <p className="text-gray-500 text-sm text-center px-4">
        またはクリックしてファイルを選択（PNG・JPEG・WebP）
      </p>
    </div>
  )
}
