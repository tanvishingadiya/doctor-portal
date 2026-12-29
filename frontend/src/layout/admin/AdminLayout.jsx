import { useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import AdminSidebar from '../../components/admin/AdminSidebar'
import AdminHeader from '../../components/admin/AdminHeader'

// Must match --breakpoint-1024 in app.css
const DESKTOP_QUERY = '(min-width: 1024px)'

const AdminLayout = () => {
    const [menuOpen, setMenuOpen] = useState(false)

    // Close the mobile menu with the Esc key
    useEffect(() => {
        if (!menuOpen) return
        const onKey = (e) => e.key === 'Escape' && setMenuOpen(false)
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
    }, [menuOpen])

    // Reset the drawer when the screen reaches the 1024 breakpoint 
    useEffect(() => {
        const desktop = window.matchMedia(DESKTOP_QUERY)
        const onChange = (e) => e.matches && setMenuOpen(false)
        desktop.addEventListener('change', onChange)
        return () => desktop.removeEventListener('change', onChange)
    }, [])

    return (
        <div className="flex h-screen w-full min-w-[320px] bg-white font-lato text-charcoal">
            <AdminSidebar isOpen={menuOpen} onClose={() => setMenuOpen(false)} />

            <div className="flex h-screen min-w-0 flex-1 flex-col">
                {/* Fixed top bar: sits outside the scroll area, so it never moves */}
                <div className="z-30 w-full shrink-0 bg-white">
                    <AdminHeader onMenuClick={() => setMenuOpen(true)} />
                </div>

                {/* scrollable with hidden scrollbar */}
                <main className="min-h-0 w-full flex-1 overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden px-3 py-4 768:px-6 768:pt-6 1024:px-[31px] 1920:px-[31px]">
                    {/* keeps content ! */}
                    <div className="mx-auto w-full min-w-0 max-w-[100%]">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    )
}

export default AdminLayout
