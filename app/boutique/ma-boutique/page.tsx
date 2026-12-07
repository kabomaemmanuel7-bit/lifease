"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { supabase } from "@/lib/supabase";

type Shop = { id: string; name: string; category_slug: string | null; description: string | null; logo_url: string | null; city: string | null };
type Product = { id: string; name: string; price: number; stock: number; image_url: string | null; is_active: boolean };

const CATS = ["Construction", "Électricité", "Plomberie", "Maison", "Électronique", "Mode", "Alimentation", "Autres"];
const MAX_SIZE = 10 * 1024 * 1024;

function safeName(n: string) { return n.replace(/[^a-zA-Z0-9._-]/g, "_"); }

export default function MaBoutiquePage() {
  const router = useRouter();
  const [uid, setUid] = useState<string | null>(null);
  const [shop, setShop] = useState<Shop | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const [name, setName] = useState("");
  const [cat, setCat] = useState(CATS[0]);
  const [city, setCity] = useState("");
  const [desc, setDesc] = useState("");
  const [logo, setLogo] = useState<File | null>(null);

  const [pName, setPName] = useState("");
  const [pPrice, setPPrice] = useState("");
  const [pStock, setPStock] = useState("1");
  const [pDesc, setPDesc] = useState("");
  const [pImage, setPImage] = useState<File | null>(null);

  useEffect(() => {
    async function load() {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) { router.push("/connexion"); return; }
      setUid(session.user.id);
      const { data: s } = await supabase.from("shops").select("id, name, category_slug, description, logo_url, city").eq("owner_id", session.user.id).maybeSingle();
      setShop((s as Shop | null) ?? null);
      if (s) {
        const { data: p } = await supabase.from("products").select("id, name, price, stock, image_url, is_active").eq("shop_id", s.id).order("created_at", { ascending: false });
        setProducts((p ?? []) as Product[]);
      }
      setLoading(false);
    }
    load();
  }, [router]);

  async function upload(file: File, prefix: string) {
    if (!uid) return null;
    const path = `${uid}/${prefix}-${Date.now()}-${safeName(file.name)}`;
    const { error: e } = await supabase.storage.from("boutiques").upload(path, file, { contentType: file.type });
    if (e) return null;
    return supabase.storage.from("boutiques").getPublicUrl(path).data.publicUrl;
  }

  async function createShop(e: React.FormEvent) {
    e.preventDefault();
    if (!uid) return;
    setError("");
    if (!name.trim()) { setError("Le nom de la boutique est obligatoire."); return; }
    if (logo && logo.size > MAX_SIZE) { setError("Le logo dépasse 10 Mo."); return; }
    setBusy(true);
    let logoUrl: string | null = null;
    if (logo) { logoUrl = await upload(logo, "logo"); if (!logoUrl) { setError("Échec de l'envoi du logo."); setBusy(false); return; } }
    const { data, error: err } = await supabase.from("shops").insert({ owner_id: uid, name: name.trim(), category_slug: cat, description: desc.trim() || null, city: city.trim() || null, logo_url: logoUrl }).select("id, name, category_slug, description, logo_url, city").single();
    setBusy(false);
    if (err || !data) { setError("Impossible de créer la boutique : " + (err?.message ?? "")); return; }
    setShop(data as Shop);
  }

  async function addProduct(e: React.FormEvent) {
    e.preventDefault();
    if (!shop) return;
    setError("");
    const price = parseInt(pPrice.replace(/\D/g, ""), 10);
    const stock = parseInt(pStock.replace(/\D/g, ""), 10);
    if (!pName.trim()) { setError("Le nom du produit est obligatoire."); return; }
    if (!price || price <= 0) { setError("Indiquez un prix valide en FCFA."); return; }
    if (!pImage) { setError("Ajoutez une photo du produit."); return; }
    if (pImage.size > MAX_SIZE) { setError("La photo dépasse 10 Mo."); return; }
    setBusy(true);
    const url = await upload(pImage, "produit");
    if (!url) { setError("Échec de l'envoi de la photo."); setBusy(false); return; }
    const { data, error: err } = await supabase.from("products").insert({ shop_id: shop.id, name: pName.trim(), description: pDesc.trim() || null, price, stock: stock || 0, category_slug: shop.category_slug, image_url: url }).select("id, name, price, stock, image_url, is_active").single();
    setBusy(false);
    if (err || !data) { setError("Impossible d'ajouter le produit : " + (err?.message ?? "")); return; }
    setProducts((prev) => [data as Product, ...prev]);
    setPName(""); setPPrice(""); setPStock("1"); setPDesc(""); setPImage(null);
  }

  async function removeProduct(id: string) {
    if (!window.confirm("Supprimer ce produit ?")) return;
    const { error: err } = await supabase.from("products").delete().eq("id", id);
    if (err) { setError("Suppression impossible : " + err.message); return; }
    setProducts((prev) => prev.filter((p) => p.id !== id));
  }

  async function toggleActive(p: Product) {
    const { error: err } = await supabase.from("products").update({ is_active: !p.is_active }).eq("id", p.id);
    if (err) { setError("Modification impossible : " + err.message); return; }
    setProducts((prev) => prev.map((x) => (x.id === p.id ? { ...x, is_active: !x.is_active } : x)));
  }

  if (loading) return <main className="mx-auto max-w-md px-5 py-6 text-sm text-ink-600">Chargement…</main>;

  return (
    <main className="mx-auto max-w-md bg-beige-50 px-5 pb-28 pt-6">
      <div className="mb-6 flex items-center gap-3">
        <Link href="/boutique" aria-label="Retour"><ChevronLeft className="h-5 w-5 text-ink-900" /></Link>
        <h1 className="text-lg font-medium text-ink-900">{shop ? "Ma boutique" : "Créer ma boutique"}</h1>
      </div>
      {error && <p className="mb-4 text-sm text-red-600" role="alert">{error}</p>}
      {!shop ? (
        <form onSubmit={createShop}>
          <label className="mb-1.5 block text-sm font-medium text-ink-900">Logo (optionnel)</label>
          <input type="file" accept="image/*" onChange={(e) => setLogo(e.target.files?.[0] ?? null)} className="mb-4 block w-full text-sm text-ink-600" />
          <Input label="Nom de la boutique" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex : Bâtir Plus" required />
          <label className="mb-1.5 block text-sm font-medium text-ink-900">Catégorie principale</label>
          <select value={cat} onChange={(e) => setCat(e.target.value)} className="mb-4 w-full rounded-md border border-wine-100 bg-white px-4 py-3 text-sm text-ink-900">{CATS.map((c) => <option key={c} value={c}>{c}</option>)}</select>
          <Input label="Ville (optionnel)" value={city} onChange={(e) => setCity(e.target.value)} placeholder="Ex : Cotonou" />
          <label className="mb-1.5 block text-sm font-medium text-ink-900">Description (optionnel)</label>
          <textarea value={desc} onChange={(e) => setDesc(e.target.value)} rows={3} className="mb-4 w-full rounded-md border border-wine-100 bg-white px-4 py-3 text-sm text-ink-900" />
          <Button type="submit" disabled={busy} className="w-full">{busy ? "Création…" : "Créer ma boutique"}</Button>
        </form>
      ) : (
        <>
          <div className="mb-5 flex items-center gap-3 rounded-2xl bg-white p-3 shadow-md">
            {shop.logo_url ? <img src={shop.logo_url} alt="" className="h-14 w-14 rounded-full object-cover" /> : <div className="flex h-14 w-14 items-center justify-center rounded-full bg-wine-600 text-xl font-semibold text-white">{shop.name.charAt(0).toUpperCase()}</div>}
            <div className="min-w-0 flex-1">
              <p className="truncate text-base font-semibold text-ink-900">{shop.name}</p>
              <p className="text-xs text-ink-400">{shop.category_slug}{shop.city ? ` · ${shop.city}` : ""}</p>
            </div>
          </div>
          <h2 className="mb-3 text-sm font-semibold text-ink-900">Ajouter un produit</h2>
          <form onSubmit={addProduct} className="mb-6">
            <Input label="Nom du produit" value={pName} onChange={(e) => setPName(e.target.value)} placeholder="Ex : Ciment CPJ 32.5" required />
            <Input label="Prix (FCFA)" type="text" value={pPrice} onChange={(e) => setPPrice(e.target.value)} placeholder="Ex : 14000" required />
            <Input label="Quantité en stock" type="text" value={pStock} onChange={(e) => setPStock(e.target.value)} required />
            <label className="mb-1.5 block text-sm font-medium text-ink-900">Description (optionnel)</label>
            <textarea value={pDesc} onChange={(e) => setPDesc(e.target.value)} rows={2} className="mb-4 w-full rounded-md border border-wine-100 bg-white px-4 py-3 text-sm text-ink-900" />
            <label className="mb-1.5 block text-sm font-medium text-ink-900">Photo</label>
            <input key={products.length} type="file" accept="image/*" onChange={(e) => setPImage(e.target.files?.[0] ?? null)} className="mb-4 block w-full text-sm text-ink-600" />
            <Button type="submit" disabled={busy} className="w-full">{busy ? "Envoi…" : "Ajouter le produit"}</Button>
          </form>
          <h2 className="mb-3 text-sm font-semibold text-ink-900">Mes produits ({products.length})</h2>
          <div className="flex flex-col gap-3">
            {products.length === 0 && <p className="text-sm text-ink-400">Aucun produit pour l’instant.</p>}
            {products.map((p) => (
              <div key={p.id} className="flex items-center gap-3 rounded-2xl bg-white p-3 shadow-md">
                {p.image_url && <img src={p.image_url} alt="" className="h-16 w-16 rounded-lg object-cover" />}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-ink-900">{p.name}</p>
                  <p className="text-xs text-ink-600">{p.price.toLocaleString("fr-FR")} FCFA · stock {p.stock}</p>
                  <div className="mt-1 flex gap-3 text-xs font-medium">
                    <button onClick={() => toggleActive(p)} className="text-wine-700">{p.is_active ? "Masquer" : "Afficher"}</button>
                    <button onClick={() => removeProduct(p.id)} className="text-red-600">Supprimer</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </main>
  );
}
