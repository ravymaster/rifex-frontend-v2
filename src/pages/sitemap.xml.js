// src/pages/sitemap.xml.js — ver src/lib/sitemapRoutes.js.
import { sitemapXml } from '@/lib/sitemapRoutes';

export function getServerSideProps({ res }) {
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
  res.write(sitemapXml(process.env.NEXT_PUBLIC_RIFEX_VISIBLE_MODULES));
  res.end();
  return { props: {} };
}

export default function Sitemap() {
  return null;
}
