import Header from "./Header";
import Footer from "./Footer";
import FloatingWhatsApp from "./FloatingWhatsApp";

export default function Layout({ children, session, onLogout }) {
  return (
    <div className="min-h-screen flex flex-col relative overflow-x-hidden bg-drafting-grid">
      <Header session={session} onLogout={onLogout} />
      <div className="flex-grow">{children}</div>
      <Footer />
      <FloatingWhatsApp />
    </div>
  );
}
