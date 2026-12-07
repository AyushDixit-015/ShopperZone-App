import React from 'react'
import './App.css'
import { Routes, Route } from 'react-router-dom'

import Navbar from './Components/Navbar'
import Footer from './Components/Footer'

import Home from './pages/Home'
import Shop from './pages/Shop'

import About from './About'
import Product from './Product'
import Dashboard from './Dashboard'
import PageNotFound from './PageNotFound'

function App() {
  return (
    <>
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/about" element={<About />} />
        <Route path="/product/:id" element={<Product />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="*" element={<PageNotFound />} />
      </Routes>

      <Footer />
    </>
  )
}

export default App