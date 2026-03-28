import { useState, useCallback } from 'react'
import { DropZone } from './components/DropZone'
import { ScaleSelector } from './components/ScaleSelector'
import { ProgressBar } from './components/ProgressBar'
import { ImageComparison } from './components/ImageComparison'
import { DownloadButton } from './components/DownloadButton'
import { useUpscaler } from './hooks/useUpscaler'
import type { ImageFile, ScaleFactor } from './types'

export default function App() {
  const [imageFile, setImageFile] = useState<ImageFile | null>(null)
  const [scale, setScale] = useState<ScaleFactor>(2)
  const { state, upscale, cancelUpscale, reset } = useUpscaler()

  const isProcessing =
    state.status === 'loading-model' || state.status === 'upscaling'

  const handleImageSelected = useCallback(
    (file: ImageFile) => {
      if (imageFile) URL.revokeObjectURL(imageFile.objectUrl)
      setImageFile(file)
      reset()
    },
    [imageFile, reset],
  )

  const handleUpscale = useCallback(() => {
    if (!imageFile) return
    upscale(imageFile, scale)
  }, [imageFile, scale, upscale])

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-900/50 backdrop-blur sticky top-0 z-10">
        <div className="container mx-auto px-4 py-3 max-w-4xl flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">✨</span>
            <h1 className="text-lg font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
              AI 画像高画質化
            </h1>
          </div>
          <span className="text-xs text-gray-500 hidden sm:block">
            完全無料・ブラウザ完結・外部送信なし
          </span>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-4xl flex flex-col gap-6">
        {/* Description */}
        <div className="text-center flex flex-col gap-1">
          <p className="text-gray-400 text-sm">
            AI（ESRGAN）を使ってブラウザ上で画像を高画質化します。画像はサーバーに送信されません。
          </p>
        </div>

        {/* Upload */}
        <DropZone onImageSelected={handleImageSelected} disabled={isProcessing} />

        {imageFile && (
          <>
            {/* Scale + Action */}
            <div className="flex flex-col sm:flex-row items-start sm:items-end gap-4">
              <div className="flex-1">
                <ScaleSelector
                  value={scale}
                  onChange={setScale}
                  disabled={isProcessing}
                />
              </div>

              {!isProcessing && state.status !== 'done' && (
                <button
                  onClick={handleUpscale}
                  className="w-full sm:w-auto px-8 py-2.5 rounded-xl
                    bg-gradient-to-r from-indigo-600 to-purple-600
                    hover:from-indigo-500 hover:to-purple-500
                    active:from-indigo-700 active:to-purple-700
                    text-white font-semibold transition-all duration-150 shadow-lg shadow-indigo-900/30"
                >
                  高画質化する
                </button>
              )}

              {!isProcessing && state.status === 'done' && (
                <button
                  onClick={() => { reset(); }}
                  className="w-full sm:w-auto px-8 py-2.5 rounded-xl
                    border border-gray-600 bg-gray-800 hover:bg-gray-700
                    text-gray-300 font-semibold transition-colors duration-150"
                >
                  もう一度
                </button>
              )}

              {isProcessing && (
                <button
                  onClick={cancelUpscale}
                  className="w-full sm:w-auto px-8 py-2.5 rounded-xl
                    border border-gray-600 bg-gray-800 hover:bg-gray-700
                    text-gray-300 font-semibold transition-colors duration-150"
                >
                  キャンセル
                </button>
              )}
            </div>

            {/* Progress */}
            {isProcessing && (
              <ProgressBar
                progress={state.progress}
                status={state.status}
                scale={scale}
                step={state.step}
              />
            )}

            {/* Error */}
            {state.status === 'error' && (
              <div className="p-4 bg-red-950/50 border border-red-800 rounded-xl text-red-400 text-sm">
                <p className="font-semibold mb-1">エラーが発生しました</p>
                <p>{state.error}</p>
              </div>
            )}

            {/* Image info preview (before upscale) */}
            {state.status === 'idle' && (
              <div className="rounded-xl border border-gray-700 overflow-hidden">
                <img
                  src={imageFile.objectUrl}
                  alt="選択した画像"
                  className="w-full max-h-[50vh] object-contain bg-gray-900"
                />
                <p className="text-xs text-gray-500 text-center py-2">
                  {imageFile.file.name} — {imageFile.width} × {imageFile.height}px
                </p>
              </div>
            )}
          </>
        )}

        {/* Result */}
        {state.status === 'done' && state.upscaledSrc && imageFile && (
          <>
            <ImageComparison
              originalSrc={imageFile.objectUrl}
              upscaledSrc={state.upscaledSrc}
              scale={scale}
              originalDimensions={{ width: imageFile.width, height: imageFile.height }}
            />
            <DownloadButton
              upscaledSrc={state.upscaledSrc}
              scale={scale}
              originalFileName={imageFile.file.name}
            />
          </>
        )}
      </main>

      <footer className="border-t border-gray-800 mt-12 py-6 text-center text-xs text-gray-600">
        画像はすべてブラウザ内で処理され、外部サーバーには送信されません。
      </footer>
    </div>
  )
}
