import { Outlet } from "react-router-dom";
import Footer from "../components/layout/Footer/Footer";
import Navbar from "../components/layout/Navbar/Navbar";
import ScrollManager from "../components/layout/ScrollManager";
import WhatsAppButton from "../components/layout/WhatsAppButton/WhatsAppButton";
import "./PublicLayout.css";

function PublicLayout() {
  return (
    <div className="public-layout">
      <ScrollManager />
      <Navbar />
      <main className="public-layout__main">
        <Outlet />
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  );
}

export default PublicLayout;
