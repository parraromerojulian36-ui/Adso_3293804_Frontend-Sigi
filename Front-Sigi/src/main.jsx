import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

import PanelInicio from './components/Panel.jsx'
import Navbar from './components/home.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <PanelInicio />
  </StrictMode>,
)
