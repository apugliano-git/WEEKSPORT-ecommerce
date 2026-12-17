import { StoreClient } from "@/components/catalog/StoreClient";
import { dailyProductOrder } from "@/lib/catalog/relatedProducts";
import { getSiteConfig } from "@/lib/siteConfig";
import { getCategorias, getTarjetas } from "@/lib/tienda/catalogo";

// Se sirve desde caché. Los cambios hechos en el panel la vencen al instante
// (ver /api/tienda/refrescar); esto es solo el respaldo, en segundos.
export const revalidate = 300;

export default async function HomePage() {
  const [config, categorias, tarjetas] = await Promise.all([getSiteConfig(), getCategorias(), getTarjetas()]);

  return (
    <main className="flex-1 w-full flex flex-col">
      <StoreClient productos={dailyProductOrder(tarjetas)} categorias={categorias} config={config} />
    </main>
  );
}
