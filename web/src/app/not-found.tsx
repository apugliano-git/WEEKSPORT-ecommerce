import Link from 'next/link'

export default function NotFound() {
  return (
    <main className="flex min-h-[60vh] flex-col items-center justify-center gap-6 px-4 text-center">
      <h1 className="text-2xl font-bold">No encontramos esta página</h1>
      <p>Puede que el producto ya no esté disponible.</p>
      <Link href="/" className="rounded-lg bg-[#F400A1] px-6 py-3 font-bold">Ver el catálogo</Link>
    </main>
  )
}
