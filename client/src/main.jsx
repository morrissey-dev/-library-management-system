import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'

import { AuthProvider } from './context/AuthContext.jsx'
import { ReadingListProvider } from './context/ReadingListContext.jsx'

import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <ReadingListProvider>
          <App />
        </ReadingListProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)