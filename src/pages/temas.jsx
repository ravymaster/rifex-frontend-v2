// src/pages/temas.jsx — página de categoría «Temas» (2026-12-28). Contenido en src/lib/rifexCatalog.js.
import CatalogPage, { catalogLayout } from '@/components/CatalogPage';
import { category } from '@/lib/rifexCatalog';

const CAT = category('temas');

export default function TemasPage() {
  return <CatalogPage cat={CAT} />;
}

TemasPage.getLayout = catalogLayout(CAT);
