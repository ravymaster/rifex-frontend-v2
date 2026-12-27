// src/pages/documentacion/warp-rent/index.jsx — Guía Warp Rent, paso 1 (PSCG: PUBLIC_NOINDEX).
// Contenido en src/lib/docs/warpRentGuide.js; diseño en src/components/docs/WarpRentGuide.jsx.
import WarpRentGuide from '@/components/docs/WarpRentGuide';
import { WARP_RENT_STEPS } from '@/lib/docs/warpRentGuide';

export default function Page() {
  return <WarpRentGuide slug={WARP_RENT_STEPS[0].slug} />;
}
