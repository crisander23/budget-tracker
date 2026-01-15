"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { supabase } from "../lib/supabase";

export default function AuthGuard({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    async function check() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      const isAuthPage =
        pathname === "/login" || pathname === "/signup";

      if (!user && !isAuthPage) {
        router.replace("/login");
      }

      if (user && isAuthPage) {
        router.replace("/");
      }

      setChecking(false);
    }

    check();
  }, [pathname, router]);

  if (checking) return <div className="p-6">Loading…</div>;

  return <>{children}</>;
}
