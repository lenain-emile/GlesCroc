import React from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { OrderPage } from './pages/OrderPage'
import { AdminPage } from './pages/AdminPage'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Route client (page d'accueil) */}
        <Route path="/" element={<OrderPage />} />
        
        {/* Route admin */}
        <Route path="/admin" element={<AdminPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App