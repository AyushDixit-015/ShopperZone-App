import React, { useState } from 'react'
import {Routes,Route} from 'react-router-dom'
import heroImg from './assets/hero.png'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import Home from './Home'
import About from './About'
import PageNotFound from './PageNotFound'
import Navbar from './Navbar'
import Product from './Product'
import Dashboard from './Dashboard'
import Profile from './Dashboard/Profile'
import Settings from './Dashboard/Settings'

function App() {
  return (
    <React.Fragment>
      <Navbar/>
      <Routes>
        <Route path='/' element={<Home/>} />
        <Route path='/about' element={<About/>} />
        <Route path='/product/:id' element={<Product/>} />
        <Route path='/dashboard' element={<Dashboard/>}>
          <Route path='profile' element={<Profile/>} />
          <Route path='settings' element={<Settings/>} />
        </Route>
        <Route path='*' element={<PageNotFound/>} />
      </Routes>
    </React.Fragment>
  )
}

export default App