import Link from "next/link";

export default function BoutiquePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-5 pb-28 text-center">
      <p className="mb-3 text-5xl">🛍️</p>
      <h1 className="mb-2 text-xl font-semibold text-ink-900">Boutique</h1>
      <p className="text-sm text-ink-600">Les produits arrivent bientôt.</p>
      <Link href="/boutique/ma-boutique" className="mt-6 rounded-xl bg-wine-600 px-6 py-3 text-sm font-semibold text-white">Ma boutique</Link>
    </main>
  );
}
