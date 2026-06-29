import { Outlet } from 'react-router-dom'
import { Sidebar, MobileNav } from '../components/layout/Sidebar'
import { TopBar } from '../components/layout/TopBar'

export function MainLayout() {
  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <Sidebar />
      <div className="relative flex min-h-screen flex-1 flex-col pb-[72px] lg:pb-0">
        <TopBar />
        <main className="flex min-h-0 flex-1 flex-col px-4 py-4 sm:px-8 lg:py-6">
          <Outlet />
        </main>
      </div>
      <MobileNav />
    </div>
  )
}
