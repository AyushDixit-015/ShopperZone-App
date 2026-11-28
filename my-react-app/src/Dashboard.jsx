import React from 'react'
import { Link, Outlet } from 'react-router-dom'

function Dashboard() {
  return (
    <div>
        <h1>Dashboard</h1>
        <div>
            <Link to="profile" className="btn btn-primary me-3">Profile</Link>
            <Link to="settings" className="btn btn-secondary">Settings</Link>
        </div>
        <Outlet/>
    </div>
  )
}

export default Dashboard