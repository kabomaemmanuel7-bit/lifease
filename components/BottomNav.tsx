"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Store, ClipboardList, User } from "lucide-react";
import { MessagesIcon } from "@/components/MessagesIcon";
import { supabase } from "@/lib/supabase";
import { countUnread } from "@/lib/unread";

const SHOWN = ["/", "/recherche", "/boutique", "/services", "/categories", "/travailleur/demandes", "/mes-demandes", "/messages", "/compte"];

export function BottomNav() {
  const pathname = usePathname();
  const [role, setRole] = useState<"client" | "worker" | null>(null);
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    async function check() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { setRole(null); return; }
      const { data } = await supabase.from("profiles").select("role").eq("id", user.id).single();
      if (data?.role === "travailleur") { setRole("worker"); setUnread(await countUnread(user.id)); }
      else if (data?.role === "client") setRole("client");
      else setRole(null);
    }
    check();
    const { data: sub } = supabase.auth.onAuthStateChange(() => { check(); });
    return () => sub.subscription.unsubscribe();
  }, [pathname]);

  if (!role || !SHOWN.includes(pathname)) return null;
  const worker = role === "worker";
  const tabs = [
    { href: "/", label: "Accueil", Icon: Home, fill: true },
    { href: "/boutique", label: "Boutique", Icon: Store, fill: false },
    { href: worker ? "/travailleur/demandes" : "/mes-demandes", label: "Demandes", Icon: ClipboardList, fill: false },
    ...(worker ? [{ href: "/messages", label: "Messages", Icon: MessagesIcon, fill: true }] : []),
    { href: "/compte", label: "Compte", Icon: User, fill: true },
  ];

  return (
    <>
      <div className="h-[76px]" />
      <nav className="fixed inset-x-0 bottom-0 z-40 bg-white shadow-[0_-4px_16px_rgba(30,60,40,0.08)]">
        <div className="mx-auto flex max-w-md">
          {tabs.map(({ href, label, Icon, fill }) => {
            const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
            return (
              <Link key={href} href={href} className={`relative flex flex-1 flex-col items-center gap-1 pb-3 pt-2 text-[12px] ${active ? "font-semibold text-wine-600" : "font-medium text-[#5B6488]"}`}>
                <span className="relative">
                  <Icon className="h-7 w-7" fill={fill ? "currentColor" : "none"} strokeWidth={fill ? 1.5 : 2.2} />
                  {href === "/messages" && unread > 0 && (
                    <span className="absolute -right-2.5 -top-2 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-500 px-1 text-[11px] font-bold text-white">{unread > 9 ? "9+" : unread}</span>
                  )}
                </span>
                {label}
                {active && <span className="absolute bottom-0 h-[3px] w-4/5 rounded-full bg-wine-600" />}
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
