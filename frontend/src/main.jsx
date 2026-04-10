import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext.jsx'
import { Web3Provider } from './context/Web3Context.jsx'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>
      <Web3Provider>
        <App />
        <Toaster position="bottom-center" reverseOrder={false} />
      </Web3Provider>
    </AuthProvider>
  </React.StrictMode>,
)
