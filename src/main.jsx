import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Home from './Home'
import Admin from './Admin'
import Cursor from './Cursor'
import './styles.css'

createRoot(document.getElementById('root')).render(
  <BrowserRouter basename={import.meta.env.BASE_URL}>
    <div className="bgfx" aria-hidden="true"><i /><i /><i /></div>
    <Cursor />
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/umid" element={<Admin />} />
    </Routes>
  </BrowserRouter>
)
