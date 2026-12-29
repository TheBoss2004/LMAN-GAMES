import { Outlet } from "react-router";
import Navbar from "../components/navbar/navbar.jsx";
import Footer from "../components/Footer/Footer.jsx";

export default function MainLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="w-full flex-1 px-4 py-8 md:px-8 xl:px-[48px]">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
