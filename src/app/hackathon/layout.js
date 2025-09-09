import Sidebar from './components/Sidebar'
import './globals.css'

export default function HackathonLayout({ children }) {
  return (
    <div className="app">
      <Sidebar />
      <div className="main-content">
        {children}
      </div>
    </div>
  )
}