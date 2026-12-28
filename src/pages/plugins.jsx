// src/pages/plugins.jsx — página de categoría «Plugins» (2026-12-28). Contenido en src/lib/rifexCatalog.js.
import CatalogPage, { catalogLayout } from '@/components/CatalogPage';
import { category } from '@/lib/rifexCatalog';

const CAT = category('plugins');

export default function PluginsPage() {
  return <CatalogPage cat={CAT} />;
}

PluginsPage.getLayout = catalogLayout(CAT);
