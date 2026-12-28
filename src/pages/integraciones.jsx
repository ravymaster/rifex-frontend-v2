// src/pages/integraciones.jsx — página de categoría «Integraciones» (2026-12-28). Contenido en src/lib/rifexCatalog.js.
import CatalogPage, { catalogLayout } from '@/components/CatalogPage';
import { category } from '@/lib/rifexCatalog';

const CAT = category('integraciones');

export default function IntegracionesPage() {
  return <CatalogPage cat={CAT} />;
}

IntegracionesPage.getLayout = catalogLayout(CAT);
