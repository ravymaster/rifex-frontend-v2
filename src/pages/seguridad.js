// src/pages/seguridad.js
// Página pública que explica de forma veraz las medidas de seguridad de Rifex.
// Rifex 2027 (2026-12-28): solo el modelo vigente (cuenta, temas, plugins,
// licencias y saldo de IA). Nunca usa "100% seguro", "sin fraude" ni
// afirmaciones legales absolutas, y nunca detalla nada que facilite evadir
// los controles descritos.
import Layout from "@/components/Layout";

export default function Seguridad() {
  return (
    <>
      <main style={{ maxWidth: 900, margin: "0 auto", padding: "24px 16px" }}>
        <h1 style={{ marginBottom: 8 }}>Seguridad y confianza en Rifex</h1>
        <p style={{ color: "#6B7280" }}>
          Estas son las medidas reales que usamos hoy para proteger tu cuenta, tus licencias y tu sitio. Las
          iremos actualizando a medida que sigamos mejorando.
        </p>

        <hr style={{ margin: "16px 0" }} />

        <section>
          <h2>Autenticación</h2>
          <p>
            Para crear una cuenta puedes usar tu correo o tu cuenta de Google. Toda sesión queda protegida por la
            infraestructura de autenticación de Supabase, el mismo estándar que usan miles de aplicaciones.
          </p>
        </section>

        <section>
          <h2>Registro de la cuenta</h2>
          <p>
            Para usar la cuenta de Rifex se completa un registro: nombre (de persona natural o de una
            empresa/organización), RUT válido, teléfono de contacto, declaración de ser mayor de 18 años, y la
            aceptación de nuestros Términos y Política de Privacidad. El RUT se valida en el servidor contra su
            dígito verificador.
          </p>
        </section>

        <section>
          <h2>Declaración de mayoría de edad</h2>
          <p>
            Todo titular de una cuenta debe declarar expresamente que es mayor de 18 años antes de poder operar en Rifex.
          </p>
        </section>

        <section>
          <h2>Verificación de la cuenta</h2>
          <p>
            Rifex aplica controles de registro, validación de identidad y titularidad de cuentas antes de habilitar
            determinadas operaciones. Los resultados de estas verificaciones son privados y no se muestran a otros
            usuarios.
          </p>
        </section>

        <section>
          <h2>Tu sitio y tus datos</h2>
          <p>
            Los temas y plugins se instalan en el sitio de cada cliente. Las reservas, contratos, firmas,
            documentos y finanzas quedan en tu WordPress, no en Rifex. Las descargas se entregan desde Rifex con
            su huella verificada y las actualizaciones llegan firmadas desde el canal oficial.
          </p>
        </section>

        <section>
          <h2>Pagos</h2>
          <p>
            Las licencias se pagan desde el panel de WordPress con el medio de pago que allí se indica, y el saldo
            de IA se paga por adelantado. Rifex nunca te pedirá contraseñas, códigos de verificación ni datos de
            tarjeta por chat, correo o formulario.
          </p>
        </section>

        <section>
          <h2>Denuncias</h2>
          <p>
            Cualquier persona puede reportar a Rifex un uso indebido de sus productos o una cuenta que incumple
            los Términos. Cada denuncia se revisa contra la evidencia disponible antes de tomar una decisión.
          </p>
        </section>

        <section>
          <h2>Protección de datos</h2>
          <p>
            Tus datos privados (RUT, teléfono, domicilio, documentos) nunca se muestran públicamente ni se entregan
            automáticamente a otros usuarios. Se usan únicamente para proteger la operación, reducir usos indebidos
            y cumplir las obligaciones aplicables. Más detalle en nuestra <a href="/privacidad">Política de
            Privacidad</a>.
          </p>
        </section>

        <section>
          <h2>Medidas ante incumplimientos</h2>
          <p>
            Un incumplimiento verificado puede derivar en la suspensión de una cuenta y de sus licencias. Rifex no
            determina por sí sola si un incumplimiento constituye un delito — eso corresponde exclusivamente a la
            autoridad competente, con la que Rifex coopera ante una solicitud válida.
          </p>
        </section>

        <p style={{ color: "#6B7280", marginTop: 24, fontSize: 13 }}>
          Última actualización: 28/12/2026. Consulta también nuestros <a href="/terminos">Términos y Condiciones</a>.
        </p>
      </main>
    </>
  );
}

Seguridad.getLayout = (page) => (
  <Layout
    title="Seguridad y confianza — Rifex"
    description="Cómo protege Rifex tu cuenta, tus licencias y tu sitio: autenticación, registro, descargas verificadas y protección de datos."
    canonicalPath="/seguridad"
  >
    {page}
  </Layout>
);
