import Sidebar from './Sidebar'
import Navbar from './Navbar'

export default function Layout({ children }) {
  return (
    <div className="flex h-screen bg-[#070a08] text-white overflow-hidden font-sans select-none">
      {/* Sidebar */}
      <Sidebar />

      {/* Main content area */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden bg-[#090c0a]">
        <Navbar />
        <main className="flex-1 overflow-y-auto px-8 py-6 relative">
          {children}
        </main>
      </div>
    </div>
  )
}
