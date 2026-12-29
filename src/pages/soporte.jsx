// src/pages/soporte.jsx
// CENTRO DE OPERACIONES (2026-12-29) — Soporte público, SIN cuenta. El cliente deja nombre, correo,
// producto y su consulta; se crea un caso en la bandeja de /admin/soporte y recibe por correo un acuse
// con su número de caso. El equipo responde a ese mismo correo. Descargas, documentación y
// solicitudes no exigen registro.
import { useState } from 'react';
import Link from 'next/link';
import Layout from '@/components/Layout';
import styles from '@/styles/contacto.module.css';
import { CATEGORIES } from '@/lib/ops/support';
import { CONTACT_EMAIL, CONTACT_MAILTO, CONTACT_PHONE_DISPLAY, WHATSAPP_URL_BASE } from '@/lib/contactoOficial';

const EMPTY = { name: '', email: '', category: 'warp-rent', site_url: '', subject: '', message: '' };

export default function Soporte() {
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState('idle');
  const [code, setCode] = useState(null);

  const update = (field, value) => setForm((f) => ({ ...f, [field]: value }));

  async function submit(e) {
    e.preventDefault();
    setStatus('sending');
    try {
      const r = await fetch('/api/soporte', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      const json = await r.json().catch(() => ({}));
      if (!r.ok || !json.ok) throw new Error(json.error || 'failed');
      setCode(json.code || null);
      setStatus('sent');
    } catch (err) {
      setStatus(err?.message === 'invalid_email' ? 'invalid_email' : 'error');
    }
  }

  return (
    <section className={styles.page}>
      <div className="container">
        <header className={styles.header}>
          <h1 className={styles.title}>Soporte</h1>
          <p className={styles.sub}>Cuéntanos qué necesitas con Warp Rent, Contratos Universales, el Asistente de IA, licencias, hosting o integraciones. No necesitas crear una cuenta: te respondemos por correo.</p>
        </header>

        <div className={styles.grid}>
          <section className={styles.card}>
            <h2 className={styles.cardTitle}>Abrir una solicitud</h2>
            {status === 'sent' ? (
              <div data-testid="soporte-enviado">
                <p><strong>Recibimos tu solicitud.</strong></p>
                {code && <p>Tu número de caso es <strong>{code}</strong>. Te enviamos un correo de confirmación; respóndelo si quieres agregar algo.</p>}
                <button type="button" className="btn btn-ghost" onClick={() => { setForm(EMPTY); setStatus('idle'); setCode(null); }}>Enviar otra solicitud</button>
              </div>
            ) : (
              <form onSubmit={submit}>
                <label className="label" htmlFor="sp-name">Nombre</label>
                <input id="sp-name" className="input" required maxLength={200} value={form.name} onChange={(e) => update('name', e.target.value)} placeholder="Tu nombre" />

                <label className="label" htmlFor="sp-email" style={{ marginTop: 10 }}>Correo</label>
                <input id="sp-email" className="input" required type="email" maxLength={254} value={form.email} onChange={(e) => update('email', e.target.value)} placeholder="tucorreo@dominio.com" />

                <label className="label" htmlFor="sp-cat" style={{ marginTop: 10 }}>¿Sobre qué es?</label>
                <select id="sp-cat" className="input" value={form.category} onChange={(e) => update('category', e.target.value)}>
                  {CATEGORIES.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
                </select>

                <label className="label" htmlFor="sp-site" style={{ marginTop: 10 }}>Dirección de tu sitio (opcional)</label>
                <input id="sp-site" className="input" maxLength={300} value={form.site_url} onChange={(e) => update('site_url', e.target.value)} placeholder="https://tusitio.cl" />

                <label className="label" htmlFor="sp-subject" style={{ marginTop: 10 }}>Asunto</label>
                <input id="sp-subject" className="input" required maxLength={200} value={form.subject} onChange={(e) => update('subject', e.target.value)} placeholder="Resumen de tu consulta" />

                <label className="label" htmlFor="sp-msg" style={{ marginTop: 10 }}>Mensaje</label>
                <textarea id="sp-msg" className="input" required rows={6} maxLength={4000} value={form.message} onChange={(e) => update('message', e.target.value)} placeholder="Cuéntanos en detalle. No incluyas contraseñas, claves de licencia ni datos de pago." />

                <div className={styles.actions}>
                  <button className="btn btn-primary" type="submit" disabled={status === 'sending'}>{status === 'sending' ? 'Enviando…' : 'Enviar solicitud'}</button>
                </div>
                {status === 'invalid_email' && <p style={{ color: '#B91C1C', marginTop: 8 }}>Revisa tu correo: lo necesitamos para responderte.</p>}
                {status === 'error' && <p style={{ color: '#B91C1C', marginTop: 8 }}>No pudimos enviar tu solicitud. Escríbenos directo a {CONTACT_EMAIL}.</p>}
                <p style={{ fontSize: 13, color: '#6B7280', marginTop: 10 }}>Usamos tu nombre y correo solo para responder esta solicitud. Más información en <Link href="/privacidad">Privacidad</Link>.</p>
              </form>
            )}
          </section>

          <aside className={styles.card}>
            <h2 className={styles.cardTitle}>Antes de escribir</h2>
            <ul className={styles.list}>
              <li>📘 <Link href="/documentacion">Documentación y guías de instalación</Link></li>
              <li>❓ <Link href="/preguntas-frecuentes">Preguntas frecuentes</Link></li>
              <li>⬇️ <Link href="/warp-rent#descarga">Descargar Warp Rent</Link> (sin registro)</li>
              <li>🖥️ <Link href="/hosting">Requisitos de hosting</Link></li>
              <li>💬 WhatsApp: <a href={WHATSAPP_URL_BASE} target="_blank" rel="noopener noreferrer">{CONTACT_PHONE_DISPLAY}</a></li>
              <li>📧 <a href={CONTACT_MAILTO}>{CONTACT_EMAIL}</a></li>
              <li>🚩 <Link href="/reportar">Reportar un problema de seguridad o contenido</Link></li>
            </ul>
          </aside>
        </div>
      </div>
    </section>
  );
}

Soporte.getLayout = (page) => (
  <Layout
    title="Soporte — Rifex"
    description="Soporte de Rifex sin crear cuenta: Warp Rent, Contratos Universales, Asistente de IA, licencias, hosting e integraciones."
    canonicalPath="/soporte"
  >
    {page}
  </Layout>
);
