import { Html, Head, Main, NextScript } from 'next/document';

export default function Document() {
  return (
    <Html lang="es">
      <Head>
        {/* Favicon e íconos — identidad 2026-12 (public/brand/rifex-icon-v2*.png, nombres versionados) */}
        <link rel="icon" href="/favicon-32-v2.png" type="image/png" sizes="32x32" />
        <link rel="icon" href="/brand/rifex-icon-v2-192.png" type="image/png" sizes="192x192" />
        <link rel="apple-touch-icon" href="/apple-touch-icon-v2.png" sizes="180x180" />

        {/* Tipografía Inter (aquí sí está OK en Next) */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap"
          rel="stylesheet"
        />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
