import React from 'react'
import { Outlet } from 'react-router-dom'

const General = () => {
    return (
        <div className="min-h-screen flex flex-col bg-white">
            <header className="h-16 border-b border-gray-200 flex items-center px-6">
                <span className="font-bold text-lg">Telemedicine</span>
            </header>
            <main className="flex-1 p-6">
                <Outlet />
            </main>
        </div>
    )
}

export default General
