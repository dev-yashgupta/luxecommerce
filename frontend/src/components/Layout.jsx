import Navbar from './Navbar'
import Footer from './Footer'

export default function Layout({ children, noFooter = false }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#f9f9f9]">
      <Navbar />
      <main className="flex-1 pt-20">
        {children}
      </main>
      {!noFooter && <Footer />}
    </div>
  )
}
