# Cotee — Plan de lanzamiento MÍNIMO

> **Versión "estoy en exámenes, no tengo tiempo"**: 10 min de tu tiempo total, todo lo demás lo manejo yo o se gestiona solo.

---

## 🎯 El plan completo: hacer 1 cosa, esperar

### Paso 1 — Una sola vez, 15 min (cuando puedas)

1. **Lemon Squeezy**: crear cuenta + subir 2 productos (Lifetime 79€, Pro 9,99€/mes)
2. **Activar License keys** en cada producto (auto-genera código por venta)
3. **Activar Customer Portal** en Settings

Esto te deja la máquina de cobrar montada **sin necesidad de ser autónomo** y con auto-envío de claves.

### Paso 2 — Pásame los 2 checkout URLs

Cuando los tengas, los conecto al `index.html` y resubes una vez más a Netlify (1 minuto tú).

### Paso 3 — UN post en Reddit

Cuando estés de humor, copias el post de abajo y lo pegas en [r/Autonomos](https://www.reddit.com/r/Autonomos/). 2 minutos. Una sola vez.

### Paso 4 — Esperar

Y a estudiar. Cuando alguien compre, te llega un email de Lemon Squeezy. Tú:
1. Copias el license key generado
2. Lo pegas en `js/app.js` (en `VALID_CODES`)
3. Drag&drop a Netlify
4. Total: 2 minutos

Si nadie compra en 30 días → no pasa nada, cero pérdida (gastaste 10€ en dominio).

Si compra alguien → genial, repite el ciclo.

---

## 📝 El ÚNICO post que tienes que pegar

### Reddit r/Autonomos

```
[Lanzamiento] Cotee — generador de presupuestos para autónomos en España, gratis

Buenas. Me cansé de tardar 30 minutos haciendo presupuestos en Word, así que he montado una herramienta web que lo hace en 2 minutos:

cotee.app

Cómo funciona:
1. Describes el trabajo en una frase
2. Cotee detecta tu sector (14 sectores: web, reformas, branding, foto, IT, carpintería, formación...) y rellena los conceptos con precios sugeridos
3. Calcula IVA e IRPF correctos
4. Exportas a PDF y mandas

Planes:
- Gratis: 3 presupuestos/mes
- Pro 9,99€/mes: ilimitado + IA Claude real (BYOK) + plantillas premium PDF + mensaje de cierre IA
- Lifetime 79€ pago único: todo lo de Pro para siempre

⚠️ Es para PRESUPUESTOS, NO facturas → está fuera de Verifactu, no necesita certificación AEAT. Vuestra facturación oficial sigue donde ya esté.

Cualquier feedback bienvenido, especialmente qué le falta para que paguéis o qué sector deberíamos cubrir mejor.

(Construido en España, gestionado vía Lemon Squeezy para no tener que ser empresa registrada todavía. Si crece, lo formalizo.)
```

**Tip de timing**: pega el post **entre lunes y miércoles, entre las 9-11am** (cuando los autónomos están con el café). Esos horarios suelen tener más engagement en r/Autonomos.

---

## 💡 Si quieres ampliar después de exámenes (opcional)

Cuando tengas tiempo, puedes copiar también el mismo post adaptado a:
- LinkedIn (más formal)
- X/Twitter (formato hilo)
- Foros de tu gremio si los hay

Pero solo si te apetece. Con **Reddit ya tienes mercado suficiente** para validar.

---

## 🤝 Lo que YO me encargo (sin que tú hagas nada)

- ✅ Mantener el código
- ✅ Arreglar bugs si aparecen
- ✅ Añadir features cuando los primeros clientes lo pidan
- ✅ Iterar copy según feedback
- ✅ Documentar todo para cuando tengas tiempo

Tú solo:
- Resubes a Netlify cuando te avise
- Cobras

---

## 📊 Expectativas honestas

| Escenario | Probabilidad estimada | Resultado |
|---|---|---|
| 0 ventas en 30 días | ~50% | Pierdes 10€ del dominio. Has aprendido a montar un SaaS. Vale igualmente. |
| 1-3 Lifetimes en 30 días | ~30% | ~150-200€ netos. Cubres dominio y café. |
| 5-15 ventas + algún Pro | ~15% | ~300-800€ primeros meses. Empieza a tener sentido reinvertir. |
| Explota (>50 ventas) | ~5% | Plantéate alta autónomo y formalización. Cosa buena. |

**El escenario realista**: cobras 100-300€ en los primeros 3 meses si el post de Reddit funciona bien. Si no funciona, dejas Cotee dormida en Netlify (gratis) y en 6 meses, cuando estés de humor, retomamos.
