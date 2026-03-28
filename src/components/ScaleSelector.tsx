import type { ScaleFactor } from '../types'

interface ScaleSelectorProps {
  value: ScaleFactor
  onChange: (scale: ScaleFactor) => void
  disabled: boolean
}

const OPTIONS: { value: ScaleFactor; label: string; note?: string }[] = [
  { value: 2, label: '2x' },
  { value: 4, label: '4x' },
  { value: 8, label: '8x', note: '低速' },
]

export function ScaleSelector({ value, onChange, disabled }: ScaleSelectorProps) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm text-gray-400 font-medium">拡大倍率</p>
      <div className="flex gap-2">
        {OPTIONS.map((opt) => {
          const selected = value === opt.value
          return (
            <label
              key={opt.value}
              className={[
                'flex items-center gap-1.5 px-5 py-2.5 rounded-xl cursor-pointer',
                'border transition-colors duration-150 text-sm font-semibold select-none',
                selected
                  ? 'border-indigo-500 bg-indigo-600 text-white'
                  : 'border-gray-600 bg-gray-800 text-gray-300 hover:border-gray-400',
                disabled ? 'opacity-50 cursor-not-allowed' : '',
              ].join(' ')}
            >
              <input
                type="radio"
                name="scale"
                value={opt.value}
                checked={selected}
                onChange={() => onChange(opt.value)}
                disabled={disabled}
                className="sr-only"
              />
              {opt.label}
              {opt.note && (
                <span className="text-xs text-indigo-300 ml-0.5">({opt.note})</span>
              )}
            </label>
          )
        })}
      </div>
    </div>
  )
}
