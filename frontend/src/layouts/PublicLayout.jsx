import { Outlet } from "react-router-dom";
import { PublicSiteProvider } from "../context/PublicSiteContext";
import Footer from "../components/layout/Footer/Footer";
import Navbar from "../components/layout/Navbar/Navbar";
import ScrollManager from "../components/layout/ScrollManager";
import WhatsAppButton from "../components/layout/WhatsAppButton/WhatsAppButton";
import "./PublicLayout.css";

function PublicLayout() {
  return (
    <PublicSiteProvider>
      <div className="public-layout">
        <ScrollManager />
        <Navbar />
        <main className="public-layout__main">
          <Outlet />
        </main>
        <Footer />
        <WhatsAppButton />
      </div>
    </PublicSiteProvider>
  );
}

export default PublicLayout;
