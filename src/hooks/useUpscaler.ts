import { useRef, useState, useCallback } from 'react'
import type { ScaleFactor, UpscaleState, ImageFile } from '../types'

const PATCH_SIZE = 64
const PADDING = 2

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyUpscaler = any

export function useUpscaler() {
  const [state, setState] = useState<UpscaleState>({
    status: 'idle',
    progress: 0,
    step: 1,
    upscaledSrc: null,
    error: null,
  })

  const upscalerCache = useRef<Partial<Record<2 | 4, AnyUpscaler>>>({})
  const abortedRef = useRef(false)

  const getUpscaler = useCallback(async (scale: 2 | 4): Promise<AnyUpscaler> => {
    if (upscalerCache.current[scale]) {
      return upscalerCache.current[scale]
    }
    // Dynamic imports — only loaded when user clicks "Upscale"
    const [{ default: Upscaler }, modelModule] = await Promise.all([
      import('upscaler'),
      scale === 2
        ? import('@upscalerjs/esrgan-slim/2x')
        : import('@upscalerjs/esrgan-slim/4x'),
    ])
    const model = modelModule.default
    const instance = new Upscaler({ model })
    upscalerCache.current[scale] = instance
    return instance
  }, [])

  const upscale = useCallback(async (imageFile: ImageFile, scale: ScaleFactor) => {
    abortedRef.current = false

    setState({
      status: 'loading-model',
      progress: 0,
      step: 1,
      upscaledSrc: null,
      error: null,
    })

    try {
      if (scale === 2 || scale === 4) {
        const instance = await getUpscaler(scale)
        if (abortedRef.current) return

        setState(s => ({ ...s, status: 'upscaling', step: 1 }))

        const result = await instance.upscale(imageFile.objectUrl, {
          output: 'base64',
          patchSize: PATCH_SIZE,
          padding: PADDING,
          progress: (pct: number) => {
            if (!abortedRef.current) {
              setState(s => ({ ...s, progress: Math.round(pct * 100) }))
            }
          },
        })

        if (abortedRef.current) return
        setState(s => ({ ...s, status: 'done', progress: 100, upscaledSrc: result }))

      } else {
        // 8x = 4x then 2x
        const instance4x = await getUpscaler(4)
        if (abortedRef.current) return

        setState(s => ({ ...s, status: 'upscaling', step: 1 }))

        const intermediate = await instance4x.upscale(imageFile.objectUrl, {
          output: 'base64',
          patchSize: PATCH_SIZE,
          padding: PADDING,
          progress: (pct: number) => {
            if (!abortedRef.current) {
              setState(s => ({ ...s, progress: Math.round(pct * 50) }))
            }
          },
        })

        if (abortedRef.current) return

        setState(s => ({ ...s, status: 'loading-model', step: 2, progress: 50 }))

        const instance2x = await getUpscaler(2)
        if (abortedRef.current) return

        setState(s => ({ ...s, status: 'upscaling', step: 2, progress: 50 }))

        const final = await instance2x.upscale(intermediate, {
          output: 'base64',
          patchSize: 128,
          padding: PADDING,
          progress: (pct: number) => {
            if (!abortedRef.current) {
              setState(s => ({ ...s, progress: 50 + Math.round(pct * 50) }))
            }
          },
        })

        if (abortedRef.current) return
        setState(s => ({ ...s, status: 'done', progress: 100, upscaledSrc: final }))
      }
    } catch (err) {
      if (abortedRef.current) return
      setState(s => ({
        ...s,
        status: 'error',
        error: err instanceof Error ? err.message : 'Unknown error occurred',
      }))
    }
  }, [getUpscaler])

  const cancelUpscale = useCallback(() => {
    abortedRef.current = true
    upscalerCache.current[2]?.abort?.()
    upscalerCache.current[4]?.abort?.()
    setState({ status: 'idle', progress: 0, step: 1, upscaledSrc: null, error: null })
  }, [])

  const reset = useCallback(() => {
    setState({ status: 'idle', progress: 0, step: 1, upscaledSrc: null, error: null })
  }, [])

  return { state, upscale, cancelUpscale, reset }
}
