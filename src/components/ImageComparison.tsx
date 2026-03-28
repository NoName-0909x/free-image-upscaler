import {
  ReactCompareSlider,
  ReactCompareSliderImage,
} from 'react-compare-slider'
import type { ScaleFactor } from '../types'

interface ImageComparisonProps {
  originalSrc: string
  upscaledSrc: string
  scale: ScaleFactor
  originalDimensions: { width: number; height: number }
}

export function ImageComparison({
  originalSrc,
  upscaledSrc,
  scale,
  originalDimensions,
}: ImageComparisonProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between text-sm text-gray-400">
        <span>
          元のサイズ: {originalDimensions.width} × {originalDimensions.height}px
        </span>
        <span>
          拡大後: {originalDimensions.width * scale} × {originalDimensions.height * scale}px
        </span>
      </div>

      <div className="rounded-xl overflow-hidden border border-gray-700 max-h-[60vh]">
        <ReactCompareSlider
          style={{ maxHeight: '60vh' }}
          itemOne={
            <div className="relative w-full h-full">
              <ReactCompareSliderImage
                src={originalSrc}
                alt="元の画像"
                style={{ objectFit: 'contain' }}
              />
              <span className="absolute top-2 left-2 bg-black/60 text-white text-xs px-2 py-1 rounded font-medium">
                Before
              </span>
            </div>
          }
          itemTwo={
            <div className="relative w-full h-full">
              <ReactCompareSliderImage
                src={upscaledSrc}
                alt="高画質化後の画像"
                style={{ objectFit: 'contain' }}
              />
              <span className="absolute top-2 right-2 bg-indigo-600/80 text-white text-xs px-2 py-1 rounded font-medium">
                After ({scale}x)
              </span>
            </div>
          }
        />
      </div>

      <p className="text-xs text-gray-500 text-center">
        スライダーを左右に動かして比較できます
      </p>
    </div>
  )
}
