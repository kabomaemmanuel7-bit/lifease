"use client";

import { useEffect } from "react";
import { supabase } from "@/lib/supabase";

function apply(t: "client" | "worker") {
  document.documentElement.setAttribute("data-theme", t);
  try { localStorage.setItem("lifease_theme", t); } catch {}
}

export default function ThemeSwitcher() {
  useEffect(() => {
    async function check() {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) { apply("client"); return; }
      const { data } = await supabase.from("profiles").select("role").eq("id", session.user.id).single();
      if (!data) return;
      apply(data.role === "travailleur" || data.role === "admin" ? "worker" : "client");
    }
    check();
    const { data: sub } = supabase.auth.onAuthStateChange(() => { check(); });
    return () => sub.subscription.unsubscribe();
  }, []);
  return null;
}
