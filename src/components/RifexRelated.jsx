// src/components/RifexRelated.jsx
// «También en Rifex» de las landings de producto (2026-12-27). Los módulos
// anteriores siguen el interruptor central (src/lib/moduleVisibility.js);
// con todos visibles, la lista es la de antes (sin productos nuevos).
import { Fragment } from 'react';
import Link from 'next/link';
import { isModuleVisible, LEGACY_MODULE_KEYS } from '@/lib/moduleVisibility';

const ITEMS = [
  { href: '/warp-conversacional', label: 'Asistente de IA' },
  { href: '/warp-rent', label: 'Warp Rent', newOnly: true },
  { href: '/contratos', label: 'Contratos Universales', newOnly: true },
  { href: '/wordpress', label: 'Asistente para WordPress', newOnly: true },
  { href: '/eventos', label: 'Eventos', module: 'eventos' },
  { href: '/campanas', label: 'Campañas', module: 'campanas' },
  { href: '/inscripciones', label: 'Inscripciones', module: 'inscripciones' },
  { href: '/medidor-qr', label: 'Medidor QR', module: 'medidor-qr' },
];

export function relatedItems({ exclude = [], extra = [] } = {}) {
  const allLegacy = LEGACY_MODULE_KEYS.every((k) => isModuleVisible(k));
  return [
    ...ITEMS.filter((it) => !exclude.includes(it.href))
      .filter((it) => (it.module ? isModuleVisible(it.module) : !(it.newOnly && allLegacy))),
    ...extra,
  ];
}

export default function RifexRelated({ className, exclude, extra }) {
  const items = relatedItems({ exclude, extra });
  return (
    <p className={className}>
      También en Rifex:{' '}
      {items.map((it, i) => (
        <Fragment key={it.href}>
          {i > 0 && ' · '}
          <Link href={it.href}>{it.label}</Link>
        </Fragment>
      ))}
    </p>
  );
}
