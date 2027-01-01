// src/pages/hosting.jsx — página de categoría «Hosting» (2026-12-28). Contenido en src/lib/rifexCatalog.js.
import CatalogPage, { catalogLayout } from '@/components/CatalogPage';
import { category } from '@/lib/rifexCatalog';

const CAT = category('hosting');

export default function HostingPage() {
  return <CatalogPage cat={CAT} />;
}

HostingPage.getLayout = catalogLayout(CAT);
