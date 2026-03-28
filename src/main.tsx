import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

// Render immediately — TF.js WebGL backend loads in the background.
// UpscalerJS is lazily initialized only when the user clicks "Upscale",
// by which time the backend import will have resolved.
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)

import('@tensorflow/tfjs-backend-webgl')
