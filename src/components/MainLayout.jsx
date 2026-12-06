import Footer from './Footer.jsx';
import Navbar from './Navbar.jsx';

export default function MainLayout({ children }) {
  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-[#060A08] text-slate-100 selection:bg-emerald-400/30 selection:text-white">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
