import { useCallback } from 'react'
import type { ScaleFactor } from '../types'

interface DownloadButtonProps {
  upscaledSrc: string
  scale: ScaleFactor
  originalFileName: string
}

function baseName(fileName: string): string {
  return fileName.replace(/\.[^/.]+$/, '')
}

async function convertToJpeg(src: string, quality = 0.92): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = img.naturalWidth
      canvas.height = img.naturalHeight
      const ctx = canvas.getContext('2d')
      if (!ctx) return reject(new Error('Canvas context unavailable'))
      ctx.drawImage(img, 0, 0)
      canvas.toBlob(
        (blob) => {
          if (!blob) return reject(new Error('Blob conversion failed'))
          resolve(URL.createObjectURL(blob))
        },
        'image/jpeg',
        quality,
      )
    }
    img.onerror = reject
    img.src = src
  })
}

export function DownloadButton({ upscaledSrc, scale, originalFileName }: DownloadButtonProps) {
  const stem = baseName(originalFileName)

  const downloadPng = useCallback(() => {
    const a = document.createElement('a')
    a.href = upscaledSrc
    a.download = `${stem}_x${scale}.png`
    a.click()
  }, [upscaledSrc, stem, scale])

  const downloadJpeg = useCallback(async () => {
    try {
      const blobUrl = await convertToJpeg(upscaledSrc)
      const a = document.createElement('a')
      a.href = blobUrl
      a.download = `${stem}_x${scale}.jpg`
      a.click()
      setTimeout(() => URL.revokeObjectURL(blobUrl), 5000)
    } catch (e) {
      console.error('JPEG conversion failed', e)
    }
  }, [upscaledSrc, stem, scale])

  return (
    <div className="flex flex-col sm:flex-row gap-3">
      <button
        onClick={downloadPng}
        className="flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-xl
          bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700
          text-white font-semibold transition-colors duration-150"
      >
        <span>⬇️</span>
        PNG でダウンロード
      </button>
      <button
        onClick={downloadJpeg}
        className="flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-xl
          bg-gray-700 hover:bg-gray-600 active:bg-gray-800
          text-white font-semibold transition-colors duration-150"
      >
        <span>⬇️</span>
        JPEG でダウンロード
      </button>
    </div>
  )
}
