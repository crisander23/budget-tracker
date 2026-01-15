"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { supabase } from "../lib/supabase";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();

  // Hide navbar on auth pages
  if (pathname === "/login" || pathname === "/signup") return null;

  async function handleLogout() {
    await supabase.auth.signOut();
    router.replace("/login");
  }

  return (
    <nav className="bg-gray-800 text-white p-4 flex gap-4 items-center">
      <Link href="/">Enter Pay</Link>
      <Link href="/summary">Summary</Link>
      <Link href="/charts">Charts</Link>

      <button
        onClick={handleLogout}
        className="ml-auto bg-red-600 px-3 py-1 rounded"
      >
        Logout
      </button>
    </nav>
  );
}
