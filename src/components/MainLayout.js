"use client";
import { usePathname } from "next/navigation";
import Navbar from "./Navbar";
import Footer from "./Footer";

export default function MainLayout({ children }) {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return children;
  return (
    <>
      <Navbar />
      {children}
      <Footer />
    </>
  );
}
