import { Outlet } from "react-router";
import Navbar from "../components/navbar/navbar.jsx";
import Footer from "../components/Footer/Footer.jsx";

export default function MainLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full flex-1 md:px-page">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
