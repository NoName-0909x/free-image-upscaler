export type ScaleFactor = 2 | 4 | 8

export type UpscaleStatus = 'idle' | 'loading-model' | 'upscaling' | 'done' | 'error'

export interface UpscaleState {
  status: UpscaleStatus
  progress: number
  step: 1 | 2
  upscaledSrc: string | null
  error: string | null
}

export interface ImageFile {
  file: File
  objectUrl: string
  width: number
  height: number
}
