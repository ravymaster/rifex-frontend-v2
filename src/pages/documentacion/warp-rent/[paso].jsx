// src/pages/documentacion/warp-rent/[paso].jsx — Guía Warp Rent, pasos 2 a 18 (PSCG: PUBLIC_NOINDEX).
// Páginas estáticas: una por paso de src/lib/docs/warpRentGuide.js; un paso desconocido da 404.
import WarpRentGuide from '@/components/docs/WarpRentGuide';
import { WARP_RENT_STEPS } from '@/lib/docs/warpRentGuide';

export default function Page({ paso }) {
  return <WarpRentGuide slug={paso} />;
}

export function getStaticPaths() {
  return { paths: WARP_RENT_STEPS.slice(1).map((s) => ({ params: { paso: s.slug } })), fallback: false };
}

export function getStaticProps({ params }) {
  return { props: { paso: params.paso } };
}
