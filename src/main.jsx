import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Home from './Home'
import Admin from './Admin'
import Snow from './Snow'
import Garland from './Garland'
import './styles.css'

createRoot(document.getElementById('root')).render(
  <BrowserRouter basename={import.meta.env.BASE_URL}>
    <div className="bg"><i /><i /><i /><i /></div>
    <div className="glow" />
    <Garland />
    <Snow />
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/umid" element={<Admin />} />
    </Routes>
  </BrowserRouter>
)
