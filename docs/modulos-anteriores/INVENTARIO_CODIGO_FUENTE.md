# Módulos anteriores — inventario del código fuente (2026-12-28)

Rifas, Eventos, Campañas, Inscripciones y Medidor QR fueron **solo pruebas**: nunca se vendieron.
Desde Rifex 2027 no aparecen en la web pública (interruptor `NEXT_PUBLIC_RIFEX_VISIBLE_MODULES` sin definir = ocultos;
`src/middleware.js` redirige sus landings y páginas asociadas a la portada).

**El código NO se borró.** Queda aquí como referencia para construir los futuros **plugins y embebidos** que el
cliente instala en su propio sitio (rumbo: todo producto es un plugin o aplicación del cliente; Rifex no aloja módulos).

## Dónde está
- En este repositorio (ramas `develop` y `main`), en los archivos listados abajo.
- Etiqueta de respaldo: `respaldo/modulos-legado-2026-12-28` (commit `820237e`), con los módulos visibles tal como estaban.
- Para verlos funcionando en DEV: definir `NEXT_PUBLIC_RIFEX_VISIBLE_MODULES=all` en Vercel y redesplegar.

## Puntos de entrada útiles para portar
- Interruptor y rutas de cada módulo: `src/lib/moduleVisibility.js` (`LEGACY_MODULES`).
- Comisión y textos de cobro: `src/lib/commissionPolicy.js`.
- Lectura pública usada por el asistente (eventos, campañas, inscripciones): `src/lib/warp/publicCatalog.js`.
- Pagos Mercado Pago (Chile; base de los futuros embebidos): `src/pages/api/checkout/mp.js` y los archivos de la sección de pagos.

## Archivos por módulo (clasificados por nombre de ruta)

### Rifas (57)

- `db/checks/2026-11-06_raffles_public_column_grants_check.sql`
- `db/checks/2026-11-08a_raffles_share_token_check.sql`
- `db/checks/2026-11-08b_raffles_close_direct_access_check.sql`
- `db/migrations/2026-08-25c_prelaunch_fix3_raffle_date_extensions_rls.sql`
- `db/migrations/2026-08-26b_event6_fase2_critical_revoke_create_tickets_for_raffle.sql`
- `db/migrations/2026-08-26c_event6_fase2_hardening_rifas_search_path_and_revoke.sql`
- `db/migrations/2026-09-07_raffle_slug_features.sql`
- `db/migrations/2026-11-06_raffles_public_column_grants.sql`
- `db/migrations/2026-11-08a_raffles_share_token.sql`
- `db/migrations/2026-11-08b_raffles_close_direct_access.sql`
- `db/migrations/2026-12-15_dev_realign_create_raffle_with_declarations.sql`
- `db/rollback/2026-11-06_raffles_public_column_grants_rollback.sql`
- `db/rollback/2026-11-08a_raffles_share_token_rollback.sql`
- `db/rollback/2026-11-08b_raffles_close_direct_access_rollback.sql`
- `db/rollback/2026-12-15_dev_realign_create_raffle_with_declarations_rollback.sql`
- `docs/rifas/CHECKOUT_UNIFICADO_V2_2026.md`
- `docs/rifas/CHECKOUT_V2_UX_CORRECTION_2026.md`
- `docs/rifas/FINAL_VISUAL_LOCK_2026.md`
- `docs/rifas/HUMAN_SLUG_V2_2026.md`
- `docs/rifas/RAFFLE_EXPERIENCE_2026.md`
- `docs/rifas/RAFFLE_VISUAL_POLISH_2026.md`
- `src/components/RaffleGonePage.jsx`
- `src/components/RifaCard.jsx`
- `src/components/rifex/RaffleChat.jsx`
- `src/components/rifex/RaffleIntroModal.jsx`
- `src/lib/publicRaffleFields.js`
- `src/lib/raffleExposure.js`
- `src/lib/raffleLabels.js`
- `src/lib/raffleShareAccess.js`
- `src/lib/raffleTicketCounts.js`
- `src/lib/raffleTime.js`
- `src/pages/api/chat/[raffleId].js`
- `src/pages/api/panel/raffles.js`
- `src/pages/api/raffles/winner.js`
- `src/pages/api/rifas/[id]/draw.js`
- `src/pages/api/rifas/[id]/extend.js`
- `src/pages/api/rifas/[id]/index.js`
- `src/pages/api/rifas/[id]/qr.png.js`
- `src/pages/api/rifas/[id]/tickets.js`
- `src/pages/api/rifas/delete.js`
- `src/pages/api/rifas/index.js`
- `src/pages/api/rifas/upload-photo.js`
- `src/pages/c/[token].jsx`
- `src/pages/chat/[raffleId].js`
- `src/pages/crear-rifa.jsx`
- `src/pages/reglas-iniciativas-premio.js`
- `src/pages/rifas.js`
- `src/pages/rifas/[id].jsx`
- `src/pages/rifas/[id]/checkout.jsx`
- `src/pages/rifas/crear.jsx`
- `src/pages/soluciones/rifas.jsx`
- `src/pages/terminos-rifas.js`
- `src/styles/crearRifa.module.css`
- `src/styles/raffleChat.module.css`
- `src/styles/rifaCard.module.css`
- `src/styles/rifaDetalle.module.css`
- `src/styles/rifas.module.css`

### Eventos (46)

- `db/migrations/2026-08-23_prelaunch_fix1_ticket_integrity.sql`
- `db/migrations/2026-08-25_event3_tickets_qr.sql`
- `db/migrations/2026-08-25b_event4_staff_scanner_checkin.sql`
- `docs/events/EVENT4_STAFF_SCANNER_CHECKIN.md`
- `docs/events/EVENT5_ANALYTICS_XLSX.md`
- `docs/events/EVENT6_SECURITY_AUDIT.md`
- `docs/events/EVENT6_SECURITY_AUDIT_FASE2.md`
- `docs/events/EVENT8_CAPACITY_LIVE_ATTENDANCE.md`
- `docs/events/EVENTS_BACKLOG.md`
- `src/components/EventoPagoResultado.jsx`
- `src/lib/eventTicketMailer.js`
- `src/lib/scannerController.js`
- `src/pages/api/events/[id]/analytics/export.js`
- `src/pages/api/events/[id]/analytics/index.js`
- `src/pages/api/events/[id]/check-in.js`
- `src/pages/api/events/[id]/checkout.js`
- `src/pages/api/events/[id]/expire-orders.js`
- `src/pages/api/events/[id]/index.js`
- `src/pages/api/events/[id]/orders-summary.js`
- `src/pages/api/events/[id]/publish.js`
- `src/pages/api/events/[id]/staff/[staffId].js`
- `src/pages/api/events/[id]/staff/index.js`
- `src/pages/api/events/[id]/ticket-types/[typeId].js`
- `src/pages/api/events/[id]/ticket-types/index.js`
- `src/pages/api/events/index.js`
- `src/pages/api/events/mine.js`
- `src/pages/api/events/orders/[token].js`
- `src/pages/api/events/tickets/[token]/index.js`
- `src/pages/api/events/tickets/[token]/qr.png.js`
- `src/pages/api/events/upload-photo.js`
- `src/pages/api/tickets/release-expired.js`
- `src/pages/crear-evento.jsx`
- `src/pages/eventos/[id].jsx`
- `src/pages/eventos/index.jsx`
- `src/pages/eventos/orden/[token].jsx`
- `src/pages/eventos/pago/error.jsx`
- `src/pages/eventos/pago/exito.jsx`
- `src/pages/eventos/pago/pendiente.jsx`
- `src/pages/panel/eventos/[id].jsx`
- `src/pages/panel/eventos/[id]/scanner.jsx`
- `src/pages/panel/eventos/index.jsx`
- `src/pages/panel/inscripciones/[id]/scanner.jsx`
- `src/pages/politica-eventos.js`
- `src/pages/soluciones/eventos.jsx`
- `src/styles/crearEvento.module.css`
- `src/styles/evento.module.css`

### Campañas (colectas) (19)

- `docs/architecture/COLECTA_V1_CONTRACT.md`
- `docs/handover/HANDOVER_RIFEX_COLECTAS_CURRENT.md`
- `src/lib/colectaMailer.js`
- `src/lib/colectaReconcile.js`
- `src/lib/colectaStatus.js`
- `src/pages/api/admin/reconcile-colecta-payments.js`
- `src/pages/api/checkout/colecta.js`
- `src/pages/api/checkout/webhook-colecta.js`
- `src/pages/api/colectas/[id].js`
- `src/pages/api/colectas/[id]/qr.png.js`
- `src/pages/api/colectas/index.js`
- `src/pages/api/colectas/mine.js`
- `src/pages/api/colectas/upload-photo.js`
- `src/pages/campanas.jsx`
- `src/pages/colectas/[id].jsx`
- `src/pages/crear-colecta.jsx`
- `src/pages/politica-campanas.js`
- `src/styles/colectaPublica.module.css`
- `src/styles/crearColecta.module.css`

### Inscripciones (26)

- `db/migrations/2026-09-04_inscripciones1_foundation.sql`
- `docs/inscripciones/INSCRIPCIONES_FUTURE_BILLING.md`
- `docs/inscripciones/INSCRIPCIONES_V1_ARCHITECTURE.md`
- `docs/inscripciones/INSCRIPCIONES_V1_MANUAL_DEV_TEST.md`
- `docs/inscripciones/INSCRIPCIONES_V1_PRODUCT.md`
- `src/lib/parseRegistrationQr.js`
- `src/lib/registrationAnalyticsWorkbook.js`
- `src/lib/registrationFreeQuota.js`
- `src/lib/registrationMailer.js`
- `src/lib/registrationPlans.js`
- `src/pages/api/inscripciones/[id]/check-in.js`
- `src/pages/api/inscripciones/[id]/export.js`
- `src/pages/api/inscripciones/[id]/index.js`
- `src/pages/api/inscripciones/[id]/participants.js`
- `src/pages/api/inscripciones/[id]/publish.js`
- `src/pages/api/inscripciones/[id]/register.js`
- `src/pages/api/inscripciones/[id]/status.js`
- `src/pages/api/inscripciones/i/[token]/index.js`
- `src/pages/api/inscripciones/i/[token]/qr.png.js`
- `src/pages/api/inscripciones/index.js`
- `src/pages/api/inscripciones/mine.js`
- `src/pages/crear-inscripcion.jsx`
- `src/pages/inscripcion/[id].jsx`
- `src/pages/inscripciones.jsx`
- `src/pages/panel/inscripciones/[id].jsx`
- `src/pages/panel/inscripciones/index.jsx`

### Medidor QR (23)

- `db/migrations/2026-09-08_medidor_qr_v1.sql`
- `db/migrations/2026-09-09_medidor_qr_free_quota_10.sql`
- `docs/medidor-qr/MEDIDOR_QR_V1.md`
- `src/components/MedidorQrPublicShell.jsx`
- `src/lib/medidorQrQuota.js`
- `src/lib/medidorQrTemplates.js`
- `src/lib/medidorQrVisitor.js`
- `src/lib/medidorQrWorkbook.js`
- `src/pages/api/medidor-qr/[id]/export.js`
- `src/pages/api/medidor-qr/[id]/index.js`
- `src/pages/api/medidor-qr/[id]/status.js`
- `src/pages/api/medidor-qr/index.js`
- `src/pages/api/medidor-qr/m/[slug]/click.js`
- `src/pages/api/medidor-qr/m/[slug]/qr.png.js`
- `src/pages/api/medidor-qr/m/[slug]/respond.js`
- `src/pages/api/medidor-qr/m/[slug]/visit.js`
- `src/pages/api/medidor-qr/mine.js`
- `src/pages/api/medidor-qr/quota.js`
- `src/pages/crear-medidor-qr.jsx`
- `src/pages/m/[slug].jsx`
- `src/pages/medidor-qr.jsx`
- `src/pages/panel/medidor-qr/[id].jsx`
- `src/pages/panel/medidor-qr/index.jsx`

### Pagos Mercado Pago y Bancos (116)

- `db/backfill/2026-11-13a_commission_snapshot_backfill_standard.sql`
- `db/db/migrations/20250911-1200-payments-link-purchases.sql`
- `db/migrations/2026-08-19_draw1_temporal_lifecycle.sql`
- `db/migrations/2026-08-24_event2_checkout_orders.sql`
- `db/migrations/2026-08-28_mp_identity_match_onboarding_correction.sql`
- `db/migrations/2026-08-30_cumplimiento1_foundation.sql`
- `db/migrations/2026-08-30_cumplimiento3_communications_and_winner_access.sql`
- `db/migrations/2026-08-30_cumplimiento4_timeline_and_escalation.sql`
- `db/migrations/2026-08-30_cumplimiento5_admin_review.sql`
- `db/migrations/2026-11-13a_commission_snapshot.sql`
- `db/migrations/2026-11-13b_commission_round_up.sql`
- `db/migrations/2026-12-09b_contratos_license_payments.sql`
- `db/migrations/2026-12-09c_contratos_license_payments_inmutable.sql`
- `db/rollback/2026-11-13a_commission_snapshot_rollback.sql`
- `docs/architecture/TRANSACTION_AND_IDEMPOTENCY_DESIGN.md`
- `docs/cumplimiento/CUMPLIMIENTO_1_FOUNDATION.md`
- `docs/cumplimiento/CUMPLIMIENTO_2_DRAW_INTEGRATION.md`
- `docs/cumplimiento/CUMPLIMIENTO_3_COMMUNICATIONS.md`
- `docs/cumplimiento/CUMPLIMIENTO_4_RESPONSES_AND_TIMELINE.md`
- `docs/cumplimiento/CUMPLIMIENTO_5_ADMIN_REVIEW.md`
- `docs/handover/NUEVA_SESION_PROMPT.md`
- `docs/integrations/PAYMENT_PROVIDER_DESIGN.md`
- `docs/recovery/R2_R3_MARKETPLACE_PAYMENT_TESTIMONY.md`
- `docs/trust/MP_IDENTITY_MATCH_AUDIT.md`
- `docs/trust/ONBOARDING_BANCOS_MP_NEUTRAL.md`
- `docs/trust/TRUST_COUNTRY_COMPLIANCE_PACKS.md`
- `docs/trust/TRUST_IMPLEMENTATION_ROADMAP.md`
- `docs/trust/TRUST_MP_ADVERSARIAL_AUDIT_2026-08.md`
- `src/components/CatalogPage.jsx`
- `src/components/CatalogTiles.jsx`
- `src/components/ConsentBanner.jsx`
- `src/components/DevBanner.jsx`
- `src/components/Grid.js`
- `src/components/Header.jsx`
- `src/components/IconCard.jsx`
- `src/components/IconsGrid.jsx`
- `src/components/Layout.jsx`
- `src/components/RifexRelated.jsx`
- `src/components/SharedAccessGate.jsx`
- `src/components/TrustBadge.jsx`
- `src/components/TrustPopup.jsx`
- `src/components/auth/AuthShell.jsx`
- `src/components/auth/GoogleButton.jsx`
- `src/components/docs/DocsPage.jsx`
- `src/components/docs/WarpRentGuide.jsx`
- `src/components/ia/IaAgentsControl.jsx`
- `src/components/panel/PaginationControls.jsx`
- `src/components/product/ProductSections.jsx`
- `src/components/rifex/BuyerForm.jsx`
- `src/components/rifex/PrizeGallery.jsx`
- `src/components/rifex/ProfileView.jsx`
- `src/components/rifex/QuantitySelector.jsx`
- `src/components/ui/Banner.jsx`
- `src/components/ui/Modal.jsx`
- `src/components/warp/WarpAssistantGlobal.jsx`
- `src/components/warp/WarpAssistantPilot.jsx`
- `src/components/warp/WarpPilotRequestForm.jsx`
- `src/lib/commissionPolicy.js`
- `src/lib/contratosCompra.js`
- `src/lib/mpIdentityMatchGate.js`
- `src/lib/mpIdentityMatchPolicy.js`
- `src/lib/mpRest.js`
- `src/lib/mpRevalidate.js`
- `src/lib/paymentEngine/__tests__/arDevOnly.test.mjs`
- `src/lib/paymentEngine/__tests__/capability.test.mjs`
- `src/lib/paymentEngine/__tests__/contracts.test.js`
- `src/lib/paymentEngine/__tests__/fallbackPolicy.test.js`
- `src/lib/paymentEngine/__tests__/feePolicy.test.js`
- `src/lib/paymentEngine/__tests__/mercadoPagoAdapter.test.js`
- `src/lib/paymentEngine/__tests__/money.test.js`
- `src/lib/paymentEngine/__tests__/mpAppConfig.test.js`
- `src/lib/paymentEngine/__tests__/noSecrets.test.js`
- `src/lib/paymentEngine/__tests__/providerRegistry.test.js`
- `src/lib/paymentEngine/__tests__/statusNormalizer.test.js`
- `src/lib/paymentEngine/adapters/mercadoPagoAdapter.js`
- `src/lib/paymentEngine/contracts.js`
- `src/lib/paymentEngine/countryRouter.js`
- `src/lib/paymentEngine/engine.js`
- `src/lib/paymentEngine/fallbackPolicy.js`
- `src/lib/paymentEngine/feePolicy.js`
- `src/lib/paymentEngine/money.js`
- `src/lib/paymentEngine/mpAppConfig.js`
- `src/lib/paymentEngine/providerRegistry.js`
- `src/lib/paymentEngine/statusNormalizer.js`
- `src/lib/paymentReconcile.js`
- `src/pages/admin/cumplimiento/[id].jsx`
- `src/pages/admin/cumplimiento/index.jsx`
- `src/pages/api/acceso-compartido.js`
- `src/pages/api/admin/cumplimiento.js`
- `src/pages/api/admin/cumplimiento/[id].js`
- `src/pages/api/admin/reconcile-payments.js`
- `src/pages/api/checkout/confirm.js`
- `src/pages/api/checkout/mp.js`
- `src/pages/api/checkout/webhook-events.js`
- `src/pages/api/checkout/webhook.js`
- `src/pages/api/cumplimiento/caso/[token].js`
- `src/pages/api/mp/disconnect.js`
- `src/pages/api/mp/oauth/callback.js`
- `src/pages/api/mp/oauth/start.js`
- `src/pages/api/mp/preference.js`
- `src/pages/api/mp/revalidate.js`
- `src/pages/api/mp/status.js`
- `src/pages/api/onboarding/trust/complete.js`
- `src/pages/api/panel/cumplimiento.js`
- `src/pages/api/panel/cumplimiento/[id].js`
- `src/pages/blog/compartir.js`
- `src/pages/checkout/index.js`
- `src/pages/cumplimiento.js`
- `src/pages/cumplimiento/caso/[token].jsx`
- `src/pages/panel/bancos.js`
- `src/pages/panel/cumplimiento/[id].jsx`
- `src/pages/panel/cumplimiento/index.jsx`
- `src/styles/bancos.module.css`
- `src/styles/checkoutReturn.module.css`
- `src/styles/checkoutV2.module.css`
- `src/styles/compartirHistoria.module.css`

### Cumplimiento y confianza (36)

- `db/migrations/2026-08-26e_trust1_onboarding.sql`
- `db/migrations/2026-08-27_trust2_identity.sql`
- `db/migrations/2026-08-27b_trust3a_identity_verification.sql`
- `db/migrations/2026-08-27c_trust3a_fix_user_deletion_fks.sql`
- `docs/trust/META_ANTIFRAUD_STATEMENT.md`
- `docs/trust/PROGRESSIVE_ONBOARDING_GATE.md`
- `docs/trust/RIFEX_TRUST_CANONICAL_DESIGN.md`
- `docs/trust/TRUST_AGE_IDENTITY_VERIFICATION.md`
- `docs/trust/TRUST_DATA_RETENTION_MATRIX.md`
- `docs/trust/TRUST_DECISIONS_FOR_RODRIGO.md`
- `docs/trust/TRUST_EMAIL_NOTIFICATION_MATRIX.md`
- `docs/trust/TRUST_LEGAL_PRIVACY_MATRIX_CHILE.md`
- `docs/trust/TRUST_POST_TRANSACTION_EVIDENCE.md`
- `docs/trust/TRUST_ROLES_AUTHORIZATION.md`
- `docs/trust/TRUST_THREAT_MODEL.md`
- `docs/trust/TRUST_UNIFIED_ONBOARDING.md`
- `src/lib/trustIdentityDocumentProcessing.js`
- `src/lib/trustIdentityGate.js`
- `src/lib/trustIdentityPolicy.js`
- `src/lib/trustIdentityVerificationGate.js`
- `src/lib/trustIdentityVerificationPolicy.js`
- `src/lib/trustOnboardingClient.js`
- `src/lib/trustOnboardingGate.js`
- `src/lib/trustOnboardingPolicy.js`
- `src/pages/api/admin/trust/case/[userId]/decision.js`
- `src/pages/api/admin/trust/case/[userId]/index.js`
- `src/pages/api/admin/trust/case/[userId]/revoke.js`
- `src/pages/api/admin/trust/queue.js`
- `src/pages/api/onboarding/trust/status.js`
- `src/pages/api/trust/identity-verification/documents.js`
- `src/pages/api/trust/identity-verification/start.js`
- `src/pages/api/trust/identity-verification/status.js`
- `src/pages/api/trust/identity-verification/submit.js`
- `src/pages/panel/admin/trust/[userId].jsx`
- `src/pages/panel/admin/trust/index.js`
- `src/pages/trust/verificar.jsx`

### Difusión y panel anterior (12)

- `docs/difusion/DIFUSION_V1.md`
- `src/lib/difusionGuides.js`
- `src/lib/moduleVisibility.js`
- `src/pages/api/perfil/[id].js`
- `src/pages/difusion.jsx`
- `src/pages/mis-iniciativas.jsx`
- `src/pages/modulo-retirado.jsx`
- `src/pages/perfil.js`
- `src/pages/perfil/[id].jsx`
- `src/pages/wizard.js`
- `src/styles/perfil.module.css`
- `src/styles/wizard.module.css`
