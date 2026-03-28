import type { ScaleFactor, UpscaleStatus } from '../types'

interface ProgressBarProps {
  progress: number
  status: UpscaleStatus
  scale: ScaleFactor
  step: 1 | 2
}

export function ProgressBar({ progress, status, scale, step }: ProgressBarProps) {
  const isLoadingModel = status === 'loading-model'
  const isUpscaling = status === 'upscaling'

  const stepLabel =
    scale === 8
      ? step === 1
        ? 'Step 1/2: 4x アップスケール中...'
        : 'Step 2/2: 2x アップスケール中...'
      : `${scale}x アップスケール中...`

  return (
    <div className="w-full flex flex-col gap-3 p-4 bg-gray-900 rounded-xl border border-gray-700">
      {/* Warning */}
      <div className="flex items-start gap-2 text-yellow-400 text-sm">
        <span className="mt-0.5 shrink-0">⚠️</span>
        <span>デバイスの性能により時間がかかる場合があります。処理中はページを閉じないでください。</span>
      </div>

      {/* Status label */}
      <div className="flex items-center gap-2 text-gray-300 text-sm">
        {isLoadingModel && (
          <>
            <span className="inline-block w-4 h-4 rounded-full border-2 border-indigo-400 border-t-transparent animate-spin shrink-0" />
            <span>AI モデルを読み込んでいます...</span>
          </>
        )}
        {isUpscaling && (
          <>
            <span className="inline-block w-4 h-4 rounded-full border-2 border-indigo-400 border-t-transparent animate-spin shrink-0" />
            <span>{stepLabel}</span>
          </>
        )}
      </div>

      {/* Progress bar */}
      <div className="w-full h-2.5 bg-gray-700 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-300"
          style={{ width: isLoadingModel ? '5%' : `${progress}%` }}
        />
      </div>

      {/* Percentage */}
      {isUpscaling && (
        <p className="text-right text-xs text-gray-400">{progress}%</p>
      )}
    </div>
  )
}
