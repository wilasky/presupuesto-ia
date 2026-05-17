# Presupuesto IA - Cotee v1

> [!NOTE]
> **Proyecto archivado (2026-05-17)**. Fue la version 1 de Cotee como SaaS de presupuestos para autonomos. Pivote: el dominio `cotee.app` ahora aloja otra cosa (portfolio + foro + hub). Mantengo este repo como **registro historico y MVP estatico funcional** por si a alguien le sirve.
>
> Postmortem completo: [cotee.app/p/presupuesto-ia](https://cotee.app/p/presupuesto-ia).
> Sucesor (otra cosa, mismo dominio): [cotee.app](https://cotee.app).

---

# Cotee - Tu proximo cliente, en 2 minutos

> SaaS web estatico para autonomos y freelancers en Espana. Genera presupuestos profesionales en menos de 2 minutos, exporta a PDF, y cierra clientes.

**Estado:** MVP completo (archivado).
**Stack:** HTML + CSS + JS vanilla. Cero build, cero servidor.
**Coste para lanzar:** ~10€ (solo dominio).

---

## Contenido del proyecto

```
presupuesto-ia/
├── index.html          # Landing page (marketing + pricing + FAQ)
├── app.html            # Generador de presupuestos (la app real)
├── css/
│   ├── style.css       # Estilos compartidos (landing + componentes)
│   └── app.css         # Estilos específicos del generador
├── js/
│   └── app.js          # Lógica: estado, IA, cálculos, PDF, localStorage
└── README.md           # Este archivo
```

**Sin dependencias locales.** Solo se carga `html2pdf.js` desde un CDN para exportar a PDF.

---

## Cómo probarlo en local (30 segundos)

Opción 1 — abrir directo:
```
Doble click sobre index.html
```

Opción 2 — servidor local (recomendado, evita restricciones de algunos navegadores):
```bash
# Si tienes Python (Windows ya lo trae)
python -m http.server 8000
# Luego abrir http://localhost:8000

# O con Node si lo tienes
npx serve .
```

---

## Cómo desplegarlo gratis en producción (5 minutos)

### Opción A — Vercel asistido por Claude (recomendado, 2 minutos)
Yo (Claude) puedo hacer el deploy por ti vía MCP. En tu próxima sesión, pídeme literalmente: **"Despliega Cotee en Vercel"** y haré:
1. Te pediré que te autentiques una vez con Vercel.
2. Crearé el proyecto.
3. Subiré los archivos.
4. Te daré la URL pública en menos de 2 minutos.

### Opción B — Vercel manual
1. Sube la carpeta a un repo de GitHub (privado o público).
2. Entra en [vercel.com](https://vercel.com) → "Import Git Repository" → conecta el repo.
3. Vercel detecta que es estático → deploy automático.
4. Tienes una URL `cotee.vercel.app` lista en 60 segundos.

### Opción C — Netlify Drop (lo más rápido sin GitHub)
1. Entra en [app.netlify.com/drop](https://app.netlify.com/drop).
2. Arrastra la carpeta `presupuesto-ia/` a la web.
3. URL pública en 30 segundos.

### Opción D — Cloudflare Pages
1. [pages.cloudflare.com](https://pages.cloudflare.com).
2. Conecta el repo de GitHub.
3. Build command: (vacío). Output dir: `/`.

**Cuando tengas dominio**, lo apuntas (CNAME) a Vercel/Netlify/Cloudflare y listo.

---

## Compra del dominio (orden de prioridad)

| # | Extensión | Precio/año | Por qué |
|---|---|---|---|
| 🥇 | `cotee.com` | ~10€ | Confianza universal. **Prioridad 1 si está libre**. |
| 🥈 | `cotee.app` | ~7€ | Best fit para autónomos españoles. SEO local mejor. |
| 🥉 | `cotee.app` | ~17€ | Solo si los anteriores están tomados. |

**Proveedores fiables** (sin upsells abusivos, transparentes):
- 🥇 [Porkbun.com](https://porkbun.com) — el más barato, sin extras ocultos, WhoisGuard gratis
- 🥈 [Namecheap.com](https://namecheap.com) — clásico, fiable, soporte 24/7
- 🥉 [DonDominio.com](https://www.dondominio.com) — español, mejor para `.es`, soporte en castellano
- ⛔ **Evita** GoDaddy y IONOS — renovaciones caras y muchos extras forzados.

Si compras `.es`, asegúrate de marcar "WHOIS Privacy" para que no aparezcan tus datos personales públicos.

---

## Cómo emitir códigos de activación (cuando vendas)

Cotee usa códigos hardcoded en `js/app.js` (`VALID_CODES`). Sistema simple, sin servidor, perfecto para los primeros 100 clientes.

### Flujo cuando alguien paga

1. Stripe te avisa por email: cliente X pagó 79€ Lifetime / 9,99€ Pro.
2. Generas un código único, lo añades al objeto `VALID_CODES` de `js/app.js`.
3. Despliegas (Vercel/Netlify auto-deploya en 30 seg al hacer push).
4. Envías el código por email al cliente.
5. Cliente entra en `cotee.app/app.html` → ⚙ Mi negocio → pega el código → click "Activar".

### Generar códigos rápido

Abre la consola del navegador (F12) en cualquier página y pega:

```js
const r = () => Math.random().toString(36).slice(2, 10).toUpperCase();
console.log(`'COTEE-LIFE-${r()}': 'lifetime',`);
console.log(`'COTEE-PRO-${r()}': 'pro',`);
```

Te imprime una línea lista para copiar y pegar en `VALID_CODES`.

### Hoja de control de ventas (recomendado)

Lleva una hoja de Google Sheets simple:

| Fecha | Email cliente | Plan | Importe | Código generado | Stripe ID |
|---|---|---|---|---|---|
| 2026-05-10 | juan@ejemplo.com | Lifetime | 79€ | COTEE-LIFE-AB12CD34 | pi_xxx |

Cuando llegues a 50 clientes, migra a backend automatizado (Vercel Function + Supabase).

---

## Killer Feature Pro: Mensaje de cierre IA

> **Cotee no solo te genera el presupuesto: también te escribe el mensaje para enviarlo.**

En el plan Pro/Lifetime con tu API key de Anthropic configurada, aparece un botón **✉️ Mensaje IA** en la barra superior. Al pulsarlo:

1. Eliges canal: **Email** / **WhatsApp** / **Formal B2B**.
2. Claude redacta un mensaje personalizado en español, con tono adaptado:
   - Email: profesional pero cercano, 80-130 palabras, con "Asunto:" incluido.
   - WhatsApp: directo, 40-70 palabras, máximo 1-2 emojis.
   - Formal B2B: registro alto, estructura clásica de carta comercial.
3. Click en **"Abrir email"** abre tu cliente de email con destinatario, asunto y cuerpo pre-rellenados.
4. Click en **"Abrir WhatsApp"** abre WhatsApp Web con el mensaje listo.
5. O simplemente **"Copiar"** y úsalo donde quieras.

**Por qué es una feature de pago** y no gratuita:
- Es una segunda llamada a Claude API — coste recurrente.
- Es la diferencia entre "herramienta" y "asistente comercial completo".
- Un autónomo que envía 10 presupuestos/mes ahorra ~2 horas/mes solo en redactar mensajes. ROI de 9,99€ obvio.

**Coste para ti, el operador:** 0€. Las llamadas las paga la API key del cliente (~0,002€ por mensaje).

---

## ⚡ Monetización SIN ser autónomo (la vía picaresca)

> **Realidad pragmática**: para vender Cotee en fase MVP con volúmenes pequeños (<3.000€/año), NO necesitas darte de alta de autónomo en España. Usa un "merchant of record".

### La solución: Lemon Squeezy (o Gumroad como alternativa)

Funcionan como un intermediario que:
- Vende EN TU NOMBRE pero **legalmente ellos son los vendedores frente al cliente**
- Manejan IVA, MOSS, facturas legales — todo automático
- Te pagan a ti la diferencia menos comisión (~8%)
- Tú declaras lo que recibas como "rendimientos de actividades económicas no habituales" en tu IRPF anual, sin alta de autónomo
- Si pasas de 3.000-5.000€/año regular: ahí sí mejor formalizar (gestor)

### Setup en Lemon Squeezy (15 min)

1. Crea cuenta en [lemonsqueezy.com](https://www.lemonsqueezy.com/) (gratis, sin empresa)
2. **Settings → Store** → completa datos de tu tienda "Cotee"
3. **Products → New product**:
   - **Producto 1: Cotee Lifetime**
     - Type: Single payment
     - Price: 79€
     - **License key generation**: ✅ Activar → "Generate license key" (Lemon Squeezy auto-genera y envía al cliente)
   - **Producto 2: Cotee Pro**
     - Type: Subscription
     - Price: 9,99€ / mes
     - License key generation: ✅
4. **Settings → Customer portal** → activar (es gratis, te da URL pública)
5. Copia los 2 checkout URLs (algo como `tucotee.lemonsqueezy.com/checkout/buy/UUID`)
6. Reemplaza en `index.html` los enlaces `app.html?plan=lifetime` y `app.html?plan=pro` por tus URLs reales

### Flujo automático tras la venta

1. Cliente paga en Lemon Squeezy
2. Lemon Squeezy:
   - Cobra la tarjeta
   - Genera factura legal con IVA correcto
   - **Envía email automático al cliente con su license key**
3. Cliente abre Cotee → ⚙ Mi negocio → pega el license key → activado
4. Tu único trabajo manual: añadir el license key generado al objeto `VALID_CODES` en `js/app.js` y resubir a Netlify

### Lemon Squeezy vs Stripe (comparativa para tu caso)

| Aspecto | Lemon Squeezy | Stripe directo |
|---|---|---|
| Requiere alta autónomo | ❌ No | ✅ Sí |
| Comisión | ~8% | ~3,5% |
| Gestiona IVA EU | ✅ Sí | ❌ Tú |
| Genera factura legal | ✅ Sí | ❌ Tú |
| License keys automáticos | ✅ Sí | ❌ Necesitas montar |
| Coste fijo mensual | 0€ | 0€ (Stripe) + 80-300€ (cuota autónomo) |
| **Para <3.000€/año** | ✅ **Ganas más** | ❌ Pierdes dinero |

---

## Playbook de monetización (de 0€ a 1.000€/mes)

### Fase 0 — Pre-lanzamiento (antes de aceptar pagos)
- [ ] Compra dominio (~10€/año en Namecheap, IONOS o Porkbun)
- [ ] Crea cuenta de **Stripe** (gratis, solo cobra cuando cobras: 1,4% + 0,25€ por venta en EU)
- [ ] Crea cuenta de **Zoho Mail** gratis para `hola@tudominio.es`
- [ ] Sube la web a Vercel/Netlify
- [ ] Conecta el dominio

**Coste fijo:** 10€/año. Total.

### Fase 1 — Cobrar sin backend (validación)

**Para el plan Lifetime (79€):**
1. Stripe Dashboard → **Payment Links** → "Create new"
2. Producto: "Cotee Lifetime", precio: 79€ (one-time)
3. Activa "Collect customer email"
4. Copia el link
5. En `index.html`, busca `app.html?plan=lifetime` y reemplaza por tu link de Stripe

**Para el plan Pro (9,99€/mes):**
1. Stripe Dashboard → Payment Links → tipo Subscription
2. Producto: "Cotee Pro", precio: 9,99€/mes
3. Reemplaza `app.html?plan=pro` en el HTML por el link

**Activación manual del Pro (durante la validación):**
- Cuando alguien paga, Stripe te envía email con su correo
- Le respondes con un código simple (ej: `PI-PRO-XXXX`)
- En la consola del navegador del cliente: `localStorage.setItem('cotee_plan','pro')`
- O añade un input "código de activación" en el modal de settings (5 líneas de código)

> **Nota:** Esto es factible para los primeros 50-100 clientes. Cuando supere esa cifra, automatiza con un webhook de Stripe + Vercel Function (1 archivo, 30 líneas).

### Fase 2 — Automatización (cuando tengas tracción)

Solo cuando tengas **20+ clientes** Pro/Lifetime:

1. **Backend serverless** (sin VPS):
   - Vercel Functions o Cloudflare Workers (free tier suficiente)
   - 1 endpoint: `/api/stripe-webhook` → recibe el evento de pago → guarda email + plan en Supabase
   - 1 endpoint: `/api/auth` → email + magic link para que el cliente acceda en cualquier dispositivo

2. **Base de datos:** Supabase (gratis hasta 500MB) para guardar usuarios y presupuestos en la nube

3. **IA real:** Claude API (Anthropic) para usuarios Pro
   - Coste: ~0,01-0,05€ por presupuesto generado
   - Margen: 9,99€ - 5€ (Stripe) - 1€ (IA estimada) = **~4€ margen mensual por cliente**
   - Lifetime: 79€ - 1,1€ Stripe = **~78€ por cliente** (sin coste recurrente porque limitas IA por mes)

### Fase 3 — Escala (1.000€+/mes)

- **SEO:** posts en blog sobre "cómo hacer presupuestos profesionales", "modelo presupuesto autónomo", "IVA en presupuestos"
- **Google Ads:** keywords de alta intención: "generador presupuesto online", "plantilla presupuesto autónomo", "como hacer un presupuesto" — CPC realista 0,30-0,80€
- **Programa de afiliados:** asesorías de autónomos, gestores → comisión 30%
- **Versión por sectores:** "Cotee para reformistas", "Cotee para diseñadores web" → SEO long-tail brutal

---

## Canales de adquisición (orden de prioridad)

### 1. Reddit (gratis, alto ROI)
- `r/Autonomos`: 60k miembros activos. Post útil + soft mention.
  - **Plantilla:** "He hecho un generador gratuito de presupuestos para autónomos porque me cansé de Excel. ¿Qué os parece? [link]"
- `r/EmprendedoresES`, `r/Spain`, `r/Madrid`, `r/Barcelona`

### 2. Twitter/X
- Hilos sobre productividad para freelancers, plantillas, SEO
- Build in public: "Día 1 de Cotee: 3 ventas"
- Tagear cuentas grandes: @AyuelaJM, @victorcampuzano, @anaspinatv (autónomos en RRSS)

### 3. LinkedIn
- Posts orientados a freelancers, "presupuesto = primer cliente perdido"
- Comentar en posts de gurús del freelance

### 4. Comunidades
- Forocoches subforo de autónomos
- Foros gremiales (reformistas, fotógrafos, diseñadores)
- Discord/Slack de freelancers en español

### 5. SEO long-tail
- Keywords: "plantilla presupuesto reforma", "presupuesto carpintería ejemplo", "como hacer presupuesto fontanero"
- 1 artículo/semana con plantilla descargable

### 6. Google Ads (cuando tengas presupuesto)
- Keywords: "hacer presupuesto online", "generador presupuesto"
- Budget test: 50€/mes
- Tracking conversión obligatorio

---

## Métricas a seguir (semana 1-4)

| Métrica | Objetivo semana 1 | Objetivo semana 4 |
|---|---|---|
| Visitas a la landing | 100 | 500 |
| Conversión a app | 30% | 35% |
| Presupuestos creados | 30 | 175 |
| Email capturados | 5 | 30 |
| Compras Lifetime | 0-1 | 3-5 |
| Compras Pro mensual | 0 | 2-3 |

**Si en 30 días < 2 ventas:** algo falla. Revisar el copy, el precio, o el canal. No invertir más antes de fix.
**Si en 30 días 5+ ventas:** invertir 50-100€ en Google Ads y escalar.

---

## Modelo financiero realista

### Escenario conservador (mes 6)
- 10 ventas Lifetime × 79€ = 790€
- 5 suscripciones Pro × 9,99€ = 49,95€/mes
- **MRR (recurrente):** 49,95€/mes
- **Ingresos totales acumulados a 6 meses:** ~1.000€-1.500€

### Escenario realista (mes 12)
- 50 ventas Lifetime acumuladas: 3.950€
- 30 Pro activos: ~300€/mes
- **MRR mes 12:** 300€/mes
- **Total año 1:** ~6.000€

### Escenario optimista (mes 12, con SEO + ads funcionando)
- 200 ventas Lifetime: 15.800€
- 100 Pro activos: ~1.000€/mes
- **MRR mes 12:** 1.000€/mes
- **Total año 1:** ~25.000€

**El producto sale rentable desde el cliente nº 2 si no contratas ads. Es un negocio realista, no un unicornio.**

---

## Roadmap técnico (post-MVP)

### Sprint 1 (semana 1-2): Polish del MVP
- [ ] Fix bugs que aparezcan tras lanzamiento
- [ ] Sistema simple de "código de activación Pro" en el frontend (input + match contra lista de códigos hardcodeada)
- [ ] Captura de email opcional al crear primer presupuesto

### Sprint 2 (mes 1): Backend mínimo
- [ ] Vercel Function para webhook de Stripe (auto-activa Pro)
- [ ] Magic link login (Supabase Auth gratis)
- [ ] Sincronización de presupuestos en la nube

### Sprint 3 (mes 2): IA real
- [ ] Endpoint `/api/generate` que llama a Claude (Haiku 4.5 → barato)
- [ ] Solo accesible para usuarios Pro/Lifetime
- [ ] Prompt template ajustado por sector

### Sprint 4 (mes 3): Funciones premium para subir el precio
- [ ] Logo en PDF (free → solo Pro)
- [ ] Plantillas premium (3-4 estilos diferentes)
- [ ] Estadísticas: enviados/aceptados/rechazados
- [ ] Compartir presupuesto por link (con tracking de apertura)

### Sprint 5 (mes 4-5): Expansión
- [ ] Generador de facturas (mercado mucho mayor pero más regulado)
- [ ] App móvil PWA
- [ ] Integraciones: Holded, Quipu, Anfix (importar/exportar)

---

## Naming & Branding (decisión: Cotee)

### Por qué se llama **Cotee**

Aplicando principios neuromarketing en el naming:

1. **Fluidez cognitiva** (Kahneman): 2 sílabas, fácil de pronunciar → percepción de confianza y calidad superior.
2. **Familiaridad fonética**: raíz "cotizar" (verbo que el autónomo ya usa: "voy a cotizar este trabajo") + terminación en -ee, patrón SaaS premium (Vimeo, Notion, Stripe, Twilio).
3. **Anclaje al beneficio**: "Cotee = cotizar fácil". Funciona como verbo en marketing: *"Cotee este trabajo en 2 minutos"*.
4. **Brandabilidad**: nombre construido, registrable como marca, googleable sin colisión con palabra común.
5. **Distintividad**: el espacio "presupuestos para autónomos" está ocupado por nombres descriptivos genéricos (PresuFacil, MisPresupuestos, etc.). Una marca propia rompe el ruido.
6. **Escalabilidad internacional**: "Cotee" funciona también en LATAM (mercado x10) e inglés (root reconocible).

### Tagline oficial

> **Cotee. Tu próximo cliente, en 2 minutos.**

### Antes de comprar el dominio (3 verificaciones, 5 minutos)

1. **Dominio disponible** (prioridad real):
   - 🥇 `cotee.com` — confianza universal, ~10€/año
   - 🥈 `cotee.app` — best fit para autónomos españoles, ~7€/año, SEO local mejor
   - 🥉 `cotee.app` — solo si los anteriores están cogidos, ~17€/año
   - Verifica en: [Porkbun](https://porkbun.com/), [Namecheap](https://www.namecheap.com/) o [DonDominio](https://www.dondominio.com/)

2. **Marca no registrada:** [oepm.es](https://www.oepm.es/) → buscador de marcas → buscar "cotee"
3. **Redes sociales libres:** verifica `@cotee` en X/Twitter, Instagram, LinkedIn

### Si por alguna razón "Cotee" no está disponible

Plan B en orden de preferencia (todos validados con los mismos principios):
- **Quotia** (`quotia.app`) — variante con root inglesa, más internacional
- **Cotyx** (`cotyx.app`) — más tech-feel, la X aporta diferenciación
- **Cotzy** (`cotzy.app`) — más juvenil

**No usar** (descartados conscientemente):
- ~~PresupuestoIA~~ — descriptivo, "IA" cliché en 2026
- ~~Presu~~ — demasiado genérico, imposible registrar marca
- ~~Cierra~~ — conjugación verbal confusa, choca fonéticamente con "sierra"

### Si decides cambiar el nombre después

Find & Replace global (VSCode: Ctrl+Shift+H):
- `Cotee` → `[NuevoNombre]`
- `Co<strong>tee</strong>` → `[Nuevo]<strong>[Nombre]</strong>`
- `cotee.app` → `[nuevo-dominio]`
- `cotee_` (storage keys) → `[nuevo]_`

Tarda 2 minutos. No toca lógica.

---

## Por qué este proyecto puede ganar dinero (TL;DR)

1. **Mercado real:** 3,4M de autónomos en España, ~30% emiten presupuestos regularmente.
2. **Dolor cuantificable:** un autónomo medio invierte 30-60 min por presupuesto = horas/semana perdidas.
3. **Disposición a pagar:** un cliente perdido por un mal presupuesto vale 200-2.000€. Pagar 10€/mes para no perder ese cliente es un ROI brutal.
4. **Competencia débil:** los grandes (Holded, Quipu) son ERPs caros y complejos. Los gratuitos (PresuFacil, Mispresupuestos) son básicos y feos. Hueco para "rápido + IA + bonito".
5. **Costes mínimos:** 10€/año + Stripe variable. Rentable desde la 2ª venta.
6. **Diferenciación clara:** "IA que redacta tus presupuestos" es un mensaje de marketing memorable.
7. **Modelo escalable:** misma arquitectura sirve para 10 o 10.000 usuarios. Sin reescritura.

---

## Próximos pasos para ti (en orden)

1. ⚡ **Hoy (5 min):** abre `index.html` en el navegador y prueba el flujo completo. Crea un presupuesto, expórtalo a PDF.
2. 📅 **Esta semana (30 min):** elige nombre + compra dominio (10€).
3. 🚀 **Esta semana (10 min):** sube el código a Vercel/Netlify, conecta el dominio.
4. 💳 **Esta semana (20 min):** crea Payment Links de Stripe para Lifetime y Pro.
5. 📣 **Próxima semana:** lanza en `r/Autonomos`, X y LinkedIn. Mide.
6. 📊 **Mes 1:** itera con feedback. Si hay tracción, automatiza activaciones y mete IA real.

---

## Soporte / dudas

Si hay algo que no entiendes del código, una función que no funciona, o quieres añadir una feature concreta — pregunta y lo iteramos. El código está pensado para que sea fácil de modificar.

**Filosofía del proyecto:** lanzar feo y cobrar antes de perfeccionar. Cada hora invertida sin validación de mercado es una hora robada al producto que sí va a vender.
