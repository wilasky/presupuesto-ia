/* ============================================
   Cotee — Lógica del generador
   ============================================ */

(() => {
  'use strict';

  // ---------- Constantes ----------
  const STORAGE_KEYS = {
    business: 'cotee_business',
    saved: 'cotee_saved_quotes',
    usage: 'cotee_usage',
    plan: 'cotee_plan',
    apiKey: 'cotee_anthropic_key',
    template: 'cotee_template'
  };
  const FREE_LIMIT = 3;
  const MONTH_KEY = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  };

  // ============================================================
  // CÓDIGOS DE ACTIVACIÓN — el operador (tú, Aitor) añade aquí
  // los códigos que vendes. Pattern recomendado:
  //   COTEE-LIFE-XXXXXXXX  → Lifetime
  //   COTEE-PRO-XXXXXXXX   → Pro (mensual; honor system, sin expiración estricta)
  //
  // Para generar códigos rápido en consola:
  //   const r = () => Math.random().toString(36).slice(2, 10).toUpperCase();
  //   `COTEE-LIFE-${r()}`
  //
  // Recuerda apuntar email del cliente ↔ código en una hoja
  // de cálculo (cuando supere 50 ventas migra a backend).
  // ============================================================
  const VALID_CODES = {
    // ===== CÓDIGO FUNDADOR (Aitor Nogales, co-creador) =====
    'COTEE-LIFE-AITOR2026': 'lifetime',

    // ===== CÓDIGOS REALES (añade según vendas) =====
    // Patrón sugerido: COTEE-LIFE-{8 chars} para Lifetime, COTEE-PRO-{8 chars} para Pro
    // Ejemplo: 'COTEE-LIFE-A1B2C3D4': 'lifetime',
  };

  // ---------- Smart concept templates (free tier "AI") ----------
  // Plantillas inteligentes por sector. La detección busca palabras clave
  // y prioriza coincidencias específicas (keywords largas = más peso).
  // En plan Pro con API key, esto se reemplaza por una llamada real a Claude.
  const TEMPLATES = {
    web: {
      keywords: ['web', 'página', 'pagina', 'sitio', 'wordpress', 'landing', 'ecommerce', 'e-commerce', 'tienda online', 'shopify', 'seo', 'diseño web', 'desarrollo web', 'app móvil', 'aplicación', 'aplicacion'],
      conceptos: [
        { d: 'Análisis de requisitos y wireframes', det: 'Reunión inicial, definición de objetivos y diseño de estructura del sitio', c: 1, p: 250 },
        { d: 'Diseño UI/UX personalizado', det: 'Diseño visual adaptado a la identidad de marca y experiencia de usuario optimizada', c: 1, p: 450 },
        { d: 'Desarrollo del sitio web', det: 'Maquetación responsive, implementación de funcionalidades y pruebas en navegadores', c: 1, p: 850 },
        { d: 'SEO básico on-page', det: 'Optimización de meta-etiquetas, estructura semántica y velocidad de carga', c: 1, p: 180 },
        { d: 'Formación y entrega', det: 'Sesión de formación al cliente para gestionar el contenido y documentación técnica', c: 1, p: 90 }
      ]
    },
    branding: {
      keywords: ['logo', 'marca', 'branding', 'identidad', 'identidad corporativa', 'manual de marca', 'diseño gráfico', 'diseño grafico', 'isotipo', 'imagotipo', 'naming', 'rebranding'],
      conceptos: [
        { d: 'Briefing estratégico de marca', det: 'Sesión inicial para definir valores, personalidad y posicionamiento de la marca', c: 1, p: 180 },
        { d: 'Investigación y bocetos', det: 'Análisis de competencia, referentes visuales y propuestas iniciales de concepto', c: 1, p: 220 },
        { d: 'Diseño de logotipo', det: 'Desarrollo de 3 propuestas de logo con variantes y selección final', c: 1, p: 480 },
        { d: 'Sistema gráfico y paleta', det: 'Tipografías, paleta de color, iconografía y guía de uso', c: 1, p: 320 },
        { d: 'Manual de identidad corporativa', det: 'Documento completo en PDF con normas de aplicación de marca', c: 1, p: 280 },
        { d: 'Entrega de archivos finales', det: 'Logo en vectorial (AI, SVG, EPS) y bitmap (PNG, JPG) en todas las variantes', c: 1, p: 90 }
      ]
    },
    reforma: {
      keywords: ['reforma', 'reformar', 'baño', 'bano', 'cocina', 'obra', 'albañil', 'albanil', 'fontanero', 'fontanería', 'fontaneria', 'electricista', 'electricidad', 'pintor', 'pintura', 'alicatado', 'sanitarios', 'manitas', 'reparación', 'reparacion', 'instalación', 'instalacion'],
      conceptos: [
        { d: 'Visita técnica y presupuesto detallado', det: 'Toma de medidas, evaluación del estado actual y propuesta de soluciones', c: 1, p: 80 },
        { d: 'Demolición y retirada de escombros', det: 'Desmontaje de elementos existentes, retirada y gestión de residuos en punto limpio', c: 1, p: 320 },
        { d: 'Materiales y suministros', det: 'Suministro de materiales según calidades acordadas con el cliente', c: 1, p: 850 },
        { d: 'Mano de obra cualificada', det: 'Trabajo de instalación y acabados realizado por profesional certificado', c: 1, p: 950 },
        { d: 'Limpieza final y entrega', det: 'Limpieza de la zona intervenida y entrega del trabajo finalizado', c: 1, p: 120 }
      ]
    },
    carpinteria: {
      keywords: ['carpintería', 'carpinteria', 'carpintero', 'madera', 'mueble', 'muebles', 'ebanistería', 'ebanisteria', 'tarima', 'parquet', 'puertas a medida', 'armario'],
      conceptos: [
        { d: 'Visita técnica y toma de medidas', det: 'Visita al lugar, medición precisa y asesoramiento sobre materiales y acabados', c: 1, p: 60 },
        { d: 'Diseño y planos', det: 'Elaboración de planos técnicos y render 3D para validación del cliente', c: 1, p: 180 },
        { d: 'Materiales (madera y herrajes)', det: 'Suministro de madera maciza/contrachapado de calidad y herrajes seleccionados', c: 1, p: 780 },
        { d: 'Fabricación en taller', det: 'Trabajo de corte, ensamblaje y lijado en taller especializado', c: 1, p: 950 },
        { d: 'Acabado y barnizado', det: 'Aplicación de barniz, tinte o lacado según preferencia del cliente', c: 1, p: 220 },
        { d: 'Instalación y montaje', det: 'Transporte e instalación a medida en el domicilio del cliente', c: 1, p: 180 }
      ]
    },
    foto: {
      keywords: ['foto', 'fotograf', 'video', 'reportaje', 'sesión fotográfica', 'sesion fotografica', 'boda', 'evento', 'producto', 'retrato', 'audiovisual', 'spot'],
      conceptos: [
        { d: 'Sesión fotográfica', det: 'Cobertura del evento o sesión según briefing acordado, incluyendo equipo profesional', c: 1, p: 350 },
        { d: 'Post-producción y retoque', det: 'Selección, edición y retoque profesional de las imágenes finales', c: 1, p: 220 },
        { d: 'Entrega digital en alta resolución', det: 'Galería online privada y archivos descargables con licencia de uso acordada', c: 1, p: 80 }
      ]
    },
    consulto: {
      keywords: ['consult', 'asesor', 'estrategia', 'auditor', 'diagnóstico', 'diagnostico', 'plan de negocio', 'coaching', 'mentor'],
      conceptos: [
        { d: 'Sesión de diagnóstico inicial', det: 'Análisis de la situación actual, objetivos y oportunidades de mejora', c: 1, p: 180 },
        { d: 'Elaboración de informe estratégico', det: 'Documento detallado con análisis, recomendaciones y plan de acción priorizado', c: 1, p: 650 },
        { d: 'Sesiones de seguimiento', det: 'Acompañamiento mensual para implementación y ajuste de estrategia', c: 3, p: 150 }
      ]
    },
    marketing: {
      keywords: ['marketing', 'redes sociales', 'rrss', 'community', 'community manager', 'ads', 'publicidad', 'campaña', 'campana', 'instagram', 'tiktok', 'facebook ads', 'google ads', 'sem', 'email marketing'],
      conceptos: [
        { d: 'Estrategia y plan de contenidos', det: 'Análisis de buyer persona, definición de tono y plan editorial mensual', c: 1, p: 350 },
        { d: 'Creación y publicación de contenido', det: 'Diseño de creatividades, redacción de copy y programación en plataformas', c: 12, p: 35 },
        { d: 'Gestión de campañas publicitarias', det: 'Configuración, optimización y reporte de campañas en Meta/Google Ads', c: 1, p: 400 },
        { d: 'Informe mensual de resultados', det: 'KPIs, análisis de rendimiento y recomendaciones para el siguiente periodo', c: 1, p: 100 }
      ]
    },
    legal: {
      keywords: ['abogado', 'legal', 'contrato', 'jurídico', 'juridico', 'notar', 'redacción de contrato', 'redaccion de contrato', 'demanda', 'reclamación', 'reclamacion'],
      conceptos: [
        { d: 'Estudio del caso', det: 'Análisis de la documentación y normativa aplicable', c: 1, p: 250 },
        { d: 'Redacción de documentación', det: 'Elaboración de los documentos legales personalizados al caso', c: 1, p: 450 },
        { d: 'Asesoramiento y revisión', det: 'Sesión de revisión con el cliente y ajustes finales', c: 1, p: 180 }
      ]
    },
    transporte: {
      keywords: ['mudanza', 'transporte', 'porte', 'envío', 'envio', 'reparto', 'logística', 'logistica', 'mensajería', 'mensajeria'],
      conceptos: [
        { d: 'Servicio de mudanza / transporte', det: 'Carga, transporte y descarga del material según volumen acordado', c: 1, p: 380 },
        { d: 'Personal de carga y descarga', det: 'Equipo profesional con experiencia en manipulación de mobiliario', c: 1, p: 240 },
        { d: 'Embalaje y protección', det: 'Materiales de embalaje (cajas, plástico burbuja) y protección de elementos delicados', c: 1, p: 95 }
      ]
    },
    jardin: {
      keywords: ['jardín', 'jardin', 'jardiner', 'césped', 'cesped', 'poda', 'paisaj', 'huerto', 'plantas', 'riego'],
      conceptos: [
        { d: 'Diseño y planificación del jardín', det: 'Visita inicial, propuesta de diseño y selección de especies vegetales', c: 1, p: 180 },
        { d: 'Trabajos de jardinería', det: 'Preparación del terreno, plantación y instalación de riego', c: 1, p: 650 },
        { d: 'Mantenimiento mensual', det: 'Visita periódica de poda, riego y cuidado general del jardín', c: 1, p: 80 }
      ]
    },
    informatica: {
      keywords: ['informática', 'informatica', 'ordenador', 'pc', 'red', 'redes', 'sistemas', 'servidor', 'mantenimiento informático', 'soporte técnico', 'soporte tecnico', 'reparar ordenador', 'antivirus', 'backup', 'copia de seguridad', 'ciberseguridad', 'firewall', 'wifi'],
      conceptos: [
        { d: 'Diagnóstico y análisis inicial', det: 'Evaluación del estado actual de equipos y red, identificación de problemas', c: 1, p: 80 },
        { d: 'Instalación y configuración', det: 'Despliegue de hardware/software, configuración de red y seguridad', c: 1, p: 320 },
        { d: 'Migración de datos y backup', det: 'Traspaso seguro de información y configuración de copias de seguridad automáticas', c: 1, p: 180 },
        { d: 'Formación al usuario', det: 'Sesión de formación práctica sobre uso, buenas prácticas y resolución básica', c: 2, p: 60 },
        { d: 'Mantenimiento mensual', det: 'Revisiones periódicas, actualizaciones de seguridad y soporte remoto', c: 1, p: 90 }
      ]
    },
    formacion: {
      keywords: ['clase', 'clases', 'curso', 'cursos', 'formación', 'formacion', 'profesor', 'maestro', 'tutor', 'idioma', 'inglés', 'ingles', 'francés', 'frances', 'particulares', 'academia'],
      conceptos: [
        { d: 'Evaluación inicial del alumno', det: 'Sesión de diagnóstico de nivel, objetivos y plan de aprendizaje personalizado', c: 1, p: 60 },
        { d: 'Material didáctico personalizado', det: 'Selección y adaptación de recursos según objetivos del alumno', c: 1, p: 80 },
        { d: 'Clases individuales', det: 'Sesiones de 60 minutos con seguimiento del progreso', c: 10, p: 35 },
        { d: 'Revisión final y certificado', det: 'Evaluación final del progreso y entrega de informe de evolución', c: 1, p: 50 }
      ]
    },
    traduccion: {
      keywords: ['traducción', 'traduccion', 'traductor', 'traducir', 'interpretación', 'interpretacion', 'localización', 'localizacion', 'subtitulado'],
      conceptos: [
        { d: 'Análisis del texto origen', det: 'Revisión, estimación del volumen y aclaración de terminología técnica con el cliente', c: 1, p: 50 },
        { d: 'Traducción profesional', det: 'Traducción del texto manteniendo tono, terminología y formato originales', c: 1, p: 380 },
        { d: 'Revisión y corrección', det: 'Segunda lectura por revisor nativo para garantizar calidad y coherencia', c: 1, p: 120 },
        { d: 'Entrega y ajustes finales', det: 'Entrega del documento final y resolución de dudas posteriores del cliente', c: 1, p: 60 }
      ]
    },
    fitness: {
      keywords: ['entrenador', 'entrenamiento', 'fitness', 'gym', 'gimnasio', 'personal trainer', 'nutrición', 'nutricion', 'dieta', 'yoga', 'pilates', 'crossfit'],
      conceptos: [
        { d: 'Evaluación física inicial', det: 'Análisis de composición corporal, objetivos y limitaciones', c: 1, p: 50 },
        { d: 'Plan de entrenamiento personalizado', det: 'Diseño de rutina mensual adaptada al objetivo del cliente', c: 1, p: 80 },
        { d: 'Sesiones de entrenamiento dirigido', det: 'Sesiones de 60 minutos con supervisión técnica directa', c: 8, p: 35 },
        { d: 'Seguimiento y ajuste mensual', det: 'Revisión de progreso, ajuste de cargas y resolución de dudas', c: 1, p: 60 }
      ]
    },
    generic: {
      keywords: [],
      conceptos: [
        { d: 'Servicios profesionales', det: 'Trabajo realizado según el alcance acordado con el cliente', c: 1, p: 500 },
        { d: 'Materiales y recursos', det: 'Materiales y herramientas necesarios para la ejecución del servicio', c: 1, p: 150 }
      ]
    }
  };

  // ---------- State ----------
  let state = {
    cliente: { nombre: '', nif: '', direccion: '', email: '' },
    conceptos: [],
    iva: 21,
    irpf: 0,
    descuento: 0,
    numero: '',
    fecha: '',
    validez: 30,
    notas: '',
    template: localStorage.getItem(STORAGE_KEYS.template) || 'clasico',
    business: loadBusiness()
  };

  // ---------- Plan / activación ----------
  function currentPlan() {
    return localStorage.getItem(STORAGE_KEYS.plan) || 'free';
  }
  function isPro() {
    const p = currentPlan();
    return p === 'pro' || p === 'lifetime';
  }
  function applyActivationCode(rawCode) {
    const code = (rawCode || '').trim().toUpperCase();
    if (!code) {
      toast('Pega un código de activación', 'error');
      return false;
    }
    const plan = VALID_CODES[code];
    if (!plan) {
      toast('Código no válido. Comprueba que lo copiaste completo.', 'error', 4000);
      return false;
    }
    localStorage.setItem(STORAGE_KEYS.plan, plan);
    refreshUsage();
    render();
    toast(`✨ Plan ${plan === 'lifetime' ? 'Lifetime' : 'Pro'} activado correctamente`, 'success', 3500);
    return true;
  }
  function deactivatePlan() {
    if (!confirm('¿Seguro que quieres volver al plan gratuito?')) return;
    localStorage.removeItem(STORAGE_KEYS.plan);
    refreshUsage();
    render();
    toast('Volviste al plan gratuito', 'info');
  }

  // ---------- BYOK: llamada real a Claude (Anthropic) ----------
  // Solo para usuarios Pro/Lifetime que pongan SU PROPIA API key.
  // Coste para ti: 0€. Coste para el cliente: ~0,005€ por presupuesto (Haiku).
  async function callClaudeAPI(prompt, apiKey) {
    const systemPrompt = `Eres un asesor experto en presupuestos para autónomos y freelancers en España. Cuando el usuario describe un trabajo, generas una lista estructurada de conceptos para un presupuesto profesional.

REGLAS:
- Genera entre 3 y 7 conceptos según el alcance.
- Cada concepto: descripción corta y profesional + detalle de 1-2 frases + cantidad realista + precio en EUROS sin IVA.
- Usa precios de mercado realistas en España 2026.
- Lenguaje: español de España, profesional pero claro.
- Responde EXCLUSIVAMENTE con un objeto JSON válido, sin markdown ni texto adicional.

FORMATO JSON OBLIGATORIO:
{
  "conceptos": [
    {"descripcion": "string", "detalle": "string", "cantidad": number, "precio": number}
  ]
}`;

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true'
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 2000,
        system: systemPrompt,
        messages: [{ role: 'user', content: prompt }]
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`API error ${response.status}: ${errText.slice(0, 200)}`);
    }
    const data = await response.json();
    const text = data.content?.[0]?.text || '';
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) throw new Error('La IA no devolvió JSON válido');
    const parsed = JSON.parse(match[0]);
    if (!Array.isArray(parsed.conceptos)) throw new Error('JSON sin array conceptos');
    return parsed.conceptos;
  }

  // ---------- DOM ----------
  const $ = (id) => document.getElementById(id);
  const preview = $('preview');

  // ---------- Init ----------
  function init() {
    setupDefaults();
    renderConceptos();
    bindEvents();
    refreshUsage();
    render();
    maybeShowWelcome();
  }

  function maybeShowWelcome() {
    // Si no hay datos de negocio configurados, sugerir hacerlo
    if (!state.business.nombre && !localStorage.getItem('cotee_welcome_dismissed')) {
      setTimeout(() => {
        toast('👋 ¡Bienvenido! Configura tus datos en ⚙ Mi negocio antes de crear el primer presupuesto.', 'info', 6000);
        localStorage.setItem('cotee_welcome_dismissed', '1');
      }, 700);
    }
  }

  function setupDefaults() {
    const today = new Date();
    state.fecha = today.toISOString().slice(0, 10);
    state.numero = generateQuoteNumber();
    $('fecha').value = state.fecha;
    $('numero').value = state.numero;

    // Si vienen del enlace de pricing
    const url = new URL(location.href);
    const plan = url.searchParams.get('plan');
    if (plan === 'pro' || plan === 'lifetime') {
      toast(`Para activar el plan ${plan === 'pro' ? 'Pro' : 'Lifetime'} contacta en hola@cotee.app tras el pago.`, 'info', 4500);
    }

    // Empezar con 1 concepto vacío
    if (state.conceptos.length === 0) {
      addConcepto();
    }

    // Cargar datos del negocio en el modal
    fillSettingsModal();
  }

  // El contador SOLO incrementa cuando el usuario guarda o exporta un presupuesto.
  // Aquí solo "miramos" el siguiente número que tocaría, sin incrementar.
  function generateQuoteNumber() {
    const year = new Date().getFullYear();
    const key = `cotee_counter_${year}`;
    const next = parseInt(localStorage.getItem(key) || '0', 10) + 1;
    return `${year}/${String(next).padStart(4, '0')}`;
  }
  // Llamar a esta función SOLO cuando se confirma una acción (guardar/exportar)
  function commitQuoteNumber() {
    const year = new Date().getFullYear();
    const key = `cotee_counter_${year}`;
    const current = parseInt(localStorage.getItem(key) || '0', 10);
    // Si el número actual ya está commited (== state.numero), no re-commit
    const expected = `${year}/${String(current).padStart(4, '0')}`;
    if (state.numero === expected) return; // ya commited
    localStorage.setItem(key, String(current + 1));
  }

  // ---------- Conceptos ----------
  function addConcepto(data = {}) {
    state.conceptos.push({
      descripcion: data.descripcion || '',
      detalle: data.detalle || '',
      cantidad: data.cantidad ?? 1,
      precio: data.precio ?? 0
    });
    renderConceptos();
    render();
  }

  function removeConcepto(idx) {
    state.conceptos.splice(idx, 1);
    if (state.conceptos.length === 0) addConcepto();
    renderConceptos();
    render();
  }

  function updateConcepto(idx, field, value) {
    if (field === 'cantidad' || field === 'precio') {
      value = parseFloat(value) || 0;
    }
    state.conceptos[idx][field] = value;
    render();
  }

  function renderConceptos() {
    const container = $('conceptos');
    container.innerHTML = '';
    state.conceptos.forEach((c, idx) => {
      const total = (c.cantidad || 0) * (c.precio || 0);
      const div = document.createElement('div');
      div.className = 'concepto';
      div.innerHTML = `
        <input type="text" placeholder="Concepto y detalle (separa con — para detalle)" data-field="descripcion" value="${escapeAttr(formatConceptoInput(c))}" />
        <input type="number" min="0" step="0.5" placeholder="Cant." data-field="cantidad" value="${c.cantidad}" />
        <input type="number" min="0" step="0.01" placeholder="Precio" data-field="precio" value="${c.precio}" />
        <span class="concepto__total">${formatMoney(total)}</span>
        <button type="button" class="concepto__remove" title="Eliminar">×</button>
      `;
      div.querySelectorAll('input').forEach(input => {
        input.addEventListener('input', (e) => {
          const field = e.target.dataset.field;
          if (field === 'descripcion') {
            const parts = e.target.value.split('—');
            state.conceptos[idx].descripcion = parts[0].trim();
            state.conceptos[idx].detalle = (parts[1] || '').trim();
            // re-render preview only, no input re-render
            const total = state.conceptos[idx].cantidad * state.conceptos[idx].precio;
            div.querySelector('.concepto__total').textContent = formatMoney(total);
            render();
          } else {
            updateConcepto(idx, field, e.target.value);
            const total = state.conceptos[idx].cantidad * state.conceptos[idx].precio;
            div.querySelector('.concepto__total').textContent = formatMoney(total);
          }
        });
      });
      div.querySelector('.concepto__remove').addEventListener('click', () => removeConcepto(idx));
      container.appendChild(div);
    });
  }

  function formatConceptoInput(c) {
    return c.detalle ? `${c.descripcion} — ${c.detalle}` : c.descripcion;
  }

  // ---------- AI Generation ----------
  // Plan gratis    → plantillas inteligentes por sector (instantáneo)
  // Plan Pro+key   → Claude API real (BYOK, ~0,005€/llamada que paga el cliente)
  // Plan Pro sin key → plantillas inteligentes (mismo que free pero ilimitado)
  async function generateWithAI() {
    const prompt = $('aiPrompt').value.trim();
    if (!prompt) {
      toast('Escribe primero una descripción del trabajo', 'error');
      return;
    }
    if (!checkUsageLimit()) return;

    const apiKey = (localStorage.getItem(STORAGE_KEYS.apiKey) || '').trim();
    const useRealAI = isPro() && apiKey.startsWith('sk-ant-');
    const btn = $('btnGenerateAI');
    const originalText = btn.textContent;

    // Extraer cliente si lo mencionan
    const clienteMatch = prompt.match(/cliente:\s*([^.]+)/i);
    if (clienteMatch && !state.cliente.nombre) {
      state.cliente.nombre = clienteMatch[1].trim();
      $('clienteNombre').value = state.cliente.nombre;
    }

    if (useRealAI) {
      btn.disabled = true;
      btn.textContent = '🧠 Pensando…';
      try {
        const conceptos = await callClaudeAPI(prompt, apiKey);
        state.conceptos = conceptos.map(c => ({
          descripcion: String(c.descripcion || '').slice(0, 200),
          detalle: String(c.detalle || '').slice(0, 500),
          cantidad: Number(c.cantidad) || 1,
          precio: Number(c.precio) || 0
        }));
        incrementUsage();
        renderConceptos();
        render();
        toast(`✨ ${conceptos.length} conceptos generados con Claude IA`, 'success');
        $('aiPrompt').value = '';
      } catch (err) {
        console.error(err);
        toast(`Error con Claude IA: ${err.message.slice(0, 80)}. Usando plantilla.`, 'error', 4500);
        // Fallback sin doble cobro: aplicamos template SIN incrementar uso
        applyTemplateMatch(prompt, /* skipIncrement */ true);
      } finally {
        btn.disabled = false;
        btn.textContent = originalText;
      }
    } else {
      applyTemplateMatch(prompt, false);
    }
  }

  function applyTemplateMatch(prompt, skipIncrement = false) {
    // Normalizamos: minúsculas + quitamos tildes para que "fontaneria" matchee "fontanería"
    const stripAccents = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const lower = stripAccents(prompt);
    let template = TEMPLATES.generic;
    let bestScore = 0;
    for (const [name, t] of Object.entries(TEMPLATES)) {
      if (name === 'generic') continue;
      // Score ponderado: keywords más largas (más específicas) pesan más
      const score = t.keywords.reduce((acc, kw) => {
        const kwNorm = stripAccents(kw);
        if (lower.includes(kwNorm)) {
          return acc + kwNorm.length; // peso = longitud de la keyword
        }
        return acc;
      }, 0);
      if (score > bestScore) { bestScore = score; template = t; }
    }
    state.conceptos = template.conceptos.map(c => ({
      descripcion: c.d, detalle: c.det, cantidad: c.c, precio: c.p
    }));
    if (!skipIncrement) incrementUsage();
    renderConceptos();
    render();
    toast(`✨ Generados ${template.conceptos.length} conceptos. Ajústalos a tu gusto.`, 'success');
    $('aiPrompt').value = '';
  }

  // ---------- Plantillas PDF ----------
  function setTemplate(name) {
    const allowed = ['clasico', 'moderno', 'minimal'];
    if (!allowed.includes(name)) return;
    if ((name === 'moderno' || name === 'minimal') && !isPro()) {
      toast('Las plantillas premium son solo para Pro/Lifetime. Activa tu plan en ⚙ Mi negocio.', 'error', 4500);
      return;
    }
    state.template = name;
    localStorage.setItem(STORAGE_KEYS.template, name);
    document.querySelectorAll('[data-template-btn]').forEach(b => {
      b.classList.toggle('is-active', b.dataset.templateBtn === name);
    });
    render();
  }

  // ---------- Usage limits ----------
  function getUsage() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEYS.usage) || '{}');
      return raw[MONTH_KEY()] || 0;
    } catch { return 0; }
  }
  function incrementUsage() {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEYS.usage) || '{}');
    raw[MONTH_KEY()] = (raw[MONTH_KEY()] || 0) + 1;
    localStorage.setItem(STORAGE_KEYS.usage, JSON.stringify(raw));
    refreshUsage();
  }
  function refreshUsage() {
    const used = getUsage();
    const plan = currentPlan();
    const el = $('usage');
    if (plan === 'lifetime') {
      el.textContent = '✨ Lifetime · Ilimitado';
      el.classList.add('usage--pro');
    } else if (plan === 'pro') {
      el.textContent = '✨ Pro · Ilimitado';
      el.classList.add('usage--pro');
    } else {
      el.textContent = `${Math.max(0, FREE_LIMIT - used)} / ${FREE_LIMIT} gratis este mes`;
      el.classList.remove('usage--pro');
    }
    // Sync template UI: if user is free, force clasico
    if (!isPro() && state.template !== 'clasico') {
      state.template = 'clasico';
      localStorage.setItem(STORAGE_KEYS.template, 'clasico');
    }
    document.querySelectorAll('[data-template-btn]').forEach(b => {
      b.classList.toggle('is-active', b.dataset.templateBtn === state.template);
      b.classList.toggle('is-locked', !isPro() && b.dataset.templateBtn !== 'clasico');
    });
  }
  function checkUsageLimit() {
    if (isPro()) return true;
    const used = getUsage();
    if (used >= FREE_LIMIT) {
      toast(`Has llegado al límite de ${FREE_LIMIT} presupuestos gratis este mes. Cotee Pro: 9,99€/mes ilimitado.`, 'error', 5000);
      setTimeout(() => location.href = 'index.html#precios', 4000);
      return false;
    }
    return true;
  }

  // ---------- Business settings ----------
  function loadBusiness() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.business)) || {
        nombre: '', nif: '', direccion: '', email: '', telefono: '', web: '', iban: '', color: '#2563eb', logo: ''
      };
    } catch {
      return { nombre: '', nif: '', direccion: '', email: '', telefono: '', web: '', iban: '', color: '#2563eb', logo: '' };
    }
  }
  function saveBusiness() {
    localStorage.setItem(STORAGE_KEYS.business, JSON.stringify(state.business));
  }
  function fillSettingsModal() {
    const b = state.business;
    $('empNombre').value = b.nombre || '';
    $('empNif').value = b.nif || '';
    $('empDireccion').value = b.direccion || '';
    $('empEmail').value = b.email || '';
    $('empTelefono').value = b.telefono || '';
    $('empWeb').value = b.web || '';
    $('empIban').value = b.iban || '';
    $('empColor').value = b.color || '#2563eb';
    $('empLogo').value = b.logo || '';
    const apiKeyInput = $('empApiKey');
    if (apiKeyInput) apiKeyInput.value = localStorage.getItem(STORAGE_KEYS.apiKey) || '';
    // Estado del plan
    const planEl = $('planStatus');
    if (planEl) {
      const plan = currentPlan();
      if (plan === 'lifetime') {
        planEl.innerHTML = '<strong>✨ Plan Lifetime activo</strong> · de por vida';
        planEl.className = 'plan-status plan-status--pro';
      } else if (plan === 'pro') {
        planEl.innerHTML = '<strong>✨ Plan Pro activo</strong>';
        planEl.className = 'plan-status plan-status--pro';
      } else {
        planEl.innerHTML = '<strong>Plan gratuito</strong> · 3 presupuestos/mes';
        planEl.className = 'plan-status';
      }
      const btnDeact = $('btnDeactivatePlan');
      if (btnDeact) btnDeact.style.display = (plan === 'free' || !plan) ? 'none' : '';
      const portalWrap = $('customerPortalWrap');
      if (portalWrap) portalWrap.style.display = (plan === 'pro' || plan === 'lifetime') ? '' : 'none';
    }
  }
  function readSettingsModal() {
    state.business = {
      nombre: $('empNombre').value.trim(),
      nif: $('empNif').value.trim(),
      direccion: $('empDireccion').value.trim(),
      email: $('empEmail').value.trim(),
      telefono: $('empTelefono').value.trim(),
      web: $('empWeb').value.trim(),
      iban: $('empIban').value.trim(),
      color: $('empColor').value,
      logo: $('empLogo').value.trim()
    };
    const apiKey = ($('empApiKey').value || '').trim();
    if (apiKey) localStorage.setItem(STORAGE_KEYS.apiKey, apiKey);
    else localStorage.removeItem(STORAGE_KEYS.apiKey);
    saveBusiness();
    render();
    closeModals();
    toast('Datos guardados ✓', 'success');
  }

  // ---------- Save / Load drafts ----------
  function getSaved() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.saved)) || [];
    } catch { return []; }
  }
  function saveDraft() {
    if (!state.cliente.nombre.trim()) {
      toast('Pon al menos el nombre del cliente para guardar', 'error');
      return;
    }
    const saved = getSaved();
    const id = state.numero || `draft-${Date.now()}`;
    const data = {
      id,
      timestamp: Date.now(),
      ...JSON.parse(JSON.stringify({
        cliente: state.cliente,
        conceptos: state.conceptos,
        iva: state.iva, irpf: state.irpf, descuento: state.descuento,
        numero: state.numero, fecha: state.fecha, validez: state.validez,
        notas: state.notas
      }))
    };
    const idx = saved.findIndex(s => s.id === id);
    if (idx >= 0) saved[idx] = data;
    else {
      saved.unshift(data);
      commitQuoteNumber(); // Solo al guardar uno NUEVO consumimos número
    }
    localStorage.setItem(STORAGE_KEYS.saved, JSON.stringify(saved));
    toast(`Guardado: ${state.cliente.nombre}`, 'success');
  }
  function renderSavedList() {
    const list = getSaved();
    const container = $('savedList');
    if (list.length === 0) {
      container.innerHTML = '<div class="saved-empty">No tienes presupuestos guardados todavía.<br>Crea uno y pulsa "Guardar borrador".</div>';
      return;
    }
    container.innerHTML = list.map(s => {
      const total = computeTotalsFor(s).total;
      const date = new Date(s.timestamp).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' });
      return `
        <div class="saved-item">
          <div class="saved-item__main">
            <div class="saved-item__title">${escapeHtml(s.cliente.nombre || 'Sin cliente')}</div>
            <div class="saved-item__meta">Nº ${escapeHtml(s.numero)} · ${formatMoney(total)} · ${date}</div>
          </div>
          <div class="saved-item__actions">
            <button class="btn btn--ghost btn--sm" data-load-id="${escapeAttr(s.id)}" title="Abrir">Abrir</button>
            <button class="btn btn--ghost btn--sm" data-dup-id="${escapeAttr(s.id)}" title="Duplicar para nuevo cliente">📋</button>
            <button class="btn btn--ghost btn--sm" data-del-id="${escapeAttr(s.id)}" title="Eliminar">🗑</button>
          </div>
        </div>
      `;
    }).join('');

    container.querySelectorAll('[data-load-id]').forEach(btn => {
      btn.addEventListener('click', () => loadDraft(btn.dataset.loadId));
    });
    container.querySelectorAll('[data-dup-id]').forEach(btn => {
      btn.addEventListener('click', () => duplicateDraft(btn.dataset.dupId));
    });
    container.querySelectorAll('[data-del-id]').forEach(btn => {
      btn.addEventListener('click', () => deleteDraft(btn.dataset.delId));
    });
  }

  function duplicateDraft(id) {
    const list = getSaved();
    const draft = list.find(s => s.id === id);
    if (!draft) return;
    // Cargar contenido pero con número nuevo y fecha de hoy
    state = { ...state, ...JSON.parse(JSON.stringify(draft)) };
    state.numero = generateQuoteNumber();
    state.fecha = new Date().toISOString().slice(0, 10);
    state.cliente = { nombre: '', nif: '', direccion: '', email: '' }; // Cliente vacío
    $('clienteNombre').value = '';
    $('clienteNif').value = '';
    $('clienteDireccion').value = '';
    $('clienteEmail').value = '';
    $('iva').value = state.iva;
    $('irpf').value = state.irpf;
    $('descuento').value = state.descuento;
    $('numero').value = state.numero;
    $('fecha').value = state.fecha;
    $('validez').value = state.validez;
    $('notas').value = state.notas || '';
    renderConceptos();
    render();
    closeModals();
    toast('📋 Duplicado. Cambia el cliente y los datos que necesites.', 'success', 3500);
  }
  function loadDraft(id) {
    const list = getSaved();
    const draft = list.find(s => s.id === id);
    if (!draft) return;
    state = { ...state, ...JSON.parse(JSON.stringify(draft)) };
    $('clienteNombre').value = state.cliente.nombre || '';
    $('clienteNif').value = state.cliente.nif || '';
    $('clienteDireccion').value = state.cliente.direccion || '';
    $('clienteEmail').value = state.cliente.email || '';
    $('iva').value = state.iva;
    $('irpf').value = state.irpf;
    $('descuento').value = state.descuento;
    $('numero').value = state.numero;
    $('fecha').value = state.fecha;
    $('validez').value = state.validez;
    $('notas').value = state.notas || '';
    renderConceptos();
    render();
    closeModals();
    toast('Presupuesto cargado', 'success');
  }
  function deleteDraft(id) {
    if (!confirm('¿Eliminar este presupuesto guardado?')) return;
    const list = getSaved().filter(s => s.id !== id);
    localStorage.setItem(STORAGE_KEYS.saved, JSON.stringify(list));
    renderSavedList();
  }

  // ---------- Cálculos ----------
  function computeTotals() { return computeTotalsFor(state); }
  function computeTotalsFor(s) {
    const subtotalBruto = s.conceptos.reduce((acc, c) => acc + (c.cantidad || 0) * (c.precio || 0), 0);
    const desc = subtotalBruto * (s.descuento / 100);
    const subtotal = subtotalBruto - desc;
    const iva = subtotal * (s.iva / 100);
    const irpf = subtotal * (s.irpf / 100);
    const total = subtotal + iva - irpf;
    return { subtotalBruto, desc, subtotal, iva, irpf, total };
  }

  // ---------- Render preview (the actual document) ----------
  function render() {
    const t = computeTotals();
    const b = state.business;
    // Color de marca: solo Pro puede usar color personalizado, gratuito usa azul Cotee
    const color = isPro() ? (b.color || '#2563eb') : '#2563eb';

    const fechaTxt = state.fecha
      ? new Date(state.fecha + 'T00:00:00').toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })
      : '';

    const validezDate = state.fecha
      ? new Date(new Date(state.fecha + 'T00:00:00').getTime() + state.validez * 86400000)
        .toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })
      : '';

    const initial = (b.nombre || 'C').trim().charAt(0).toUpperCase();
    // Logo personalizado en PDF: solo Pro/Lifetime
    const logoHtml = (isPro() && b.logo)
      ? `<img src="${escapeAttr(b.logo)}" alt="logo" onerror="this.outerHTML='${initial}'">`
      : initial;

    // Aplicar plantilla seleccionada
    preview.className = `preview-doc template-${state.template || 'clasico'}`;

    const conceptosHtml = state.conceptos
      .filter(c => c.descripcion || c.precio > 0)
      .map(c => {
        const total = (c.cantidad || 0) * (c.precio || 0);
        return `
          <tr>
            <td>
              <div class="doc__concepto">${escapeHtml(c.descripcion || '—')}</div>
              ${c.detalle ? `<div class="doc__detalle">${escapeHtml(c.detalle)}</div>` : ''}
            </td>
            <td>${(c.cantidad || 0).toFixed(c.cantidad % 1 === 0 ? 0 : 2)}</td>
            <td>${formatMoney(c.precio || 0)}</td>
            <td>${formatMoney(total)}</td>
          </tr>
        `;
      }).join('') || `<tr><td colspan="4" style="text-align:center; color:#94a3b8; padding: 28px 10px;">Añade conceptos al presupuesto…</td></tr>`;

    preview.style.setProperty('--brand-color', color);

    preview.innerHTML = `
      <div class="doc__head">
        <div class="doc__brand">
          <div class="doc__logo" style="background:${color}">${logoHtml}</div>
          <div class="doc__brand-text">
            ${escapeHtml(b.nombre || 'Tu negocio')}
            <small>${escapeHtml(b.nif || 'NIF')} · ${escapeHtml(b.email || 'email@negocio.es')}</small>
          </div>
        </div>
        <div class="doc__meta">
          <h1>Presupuesto</h1>
          <p><strong>Nº ${escapeHtml(state.numero)}</strong></p>
          <p>${fechaTxt}</p>
          ${validezDate ? `<p>Válido hasta: ${validezDate}</p>` : ''}
        </div>
      </div>

      <div class="doc__parties">
        <div class="doc__party">
          <h3>De</h3>
          <p>${escapeHtml(b.nombre || 'Tu nombre / negocio')}</p>
          ${b.nif ? `<p>${escapeHtml(b.nif)}</p>` : ''}
          ${b.direccion ? `<p>${escapeHtml(b.direccion)}</p>` : ''}
          ${b.telefono ? `<p>${escapeHtml(b.telefono)}</p>` : ''}
          ${b.email ? `<p>${escapeHtml(b.email)}</p>` : ''}
          ${b.web ? `<p>${escapeHtml(b.web)}</p>` : ''}
        </div>
        <div class="doc__party">
          <h3>Para</h3>
          <p>${escapeHtml(state.cliente.nombre || 'Cliente')}</p>
          ${state.cliente.nif ? `<p>${escapeHtml(state.cliente.nif)}</p>` : ''}
          ${state.cliente.direccion ? `<p>${escapeHtml(state.cliente.direccion)}</p>` : ''}
          ${state.cliente.email ? `<p>${escapeHtml(state.cliente.email)}</p>` : ''}
        </div>
      </div>

      <table class="doc__table">
        <thead>
          <tr>
            <th>Concepto</th>
            <th>Cant.</th>
            <th>Precio</th>
            <th>Total</th>
          </tr>
        </thead>
        <tbody>${conceptosHtml}</tbody>
      </table>

      <div class="doc__totals">
        ${state.descuento > 0 ? `
          <div class="row"><span>Subtotal bruto</span><span>${formatMoney(t.subtotalBruto)}</span></div>
          <div class="row"><span>Descuento (${state.descuento}%)</span><span>− ${formatMoney(t.desc)}</span></div>
        ` : ''}
        <div class="row"><span>Base imponible</span><span>${formatMoney(t.subtotal)}</span></div>
        ${state.iva > 0 ? `<div class="row"><span>IVA (${state.iva}%)</span><span>+ ${formatMoney(t.iva)}</span></div>` : ''}
        ${state.irpf > 0 ? `<div class="row"><span>IRPF (${state.irpf}%)</span><span>− ${formatMoney(t.irpf)}</span></div>` : ''}
        <div class="row row--total"><span>TOTAL</span><span>${formatMoney(t.total)}</span></div>
      </div>

      ${state.notas ? `
        <div class="doc__notas">
          <h3>Condiciones y notas</h3>
          <p>${escapeHtml(state.notas)}</p>
        </div>
      ` : ''}

      ${b.iban ? `
        <div class="doc__notas">
          <h3>Datos de pago</h3>
          <p><strong>IBAN:</strong> ${escapeHtml(b.iban)}</p>
        </div>
      ` : ''}

      <div class="doc__foot">
        Presupuesto generado con Cotee · cotee.app
      </div>
    `;
  }

  // ---------- PDF Export ----------
  function exportPDF() {
    if (!state.business.nombre) {
      if (!confirm('Aún no has configurado los datos de tu negocio. ¿Quieres seguir y descargar el PDF de todos modos?')) {
        openModal('modalSettings');
        return;
      }
    }
    if (!checkUsageLimit()) return;

    const filename = `Presupuesto_${state.numero.replace(/\//g, '-')}_${(state.cliente.nombre || 'cliente').replace(/[^a-zA-Z0-9]/g, '_')}.pdf`;

    const opt = {
      margin: [10, 10, 10, 10],
      filename,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    toast('Generando PDF…', 'info');
    html2pdf().set(opt).from(preview).save().then(() => {
      commitQuoteNumber(); // Reservamos este nº definitivamente
      toast('PDF descargado ✓', 'success');
    }).catch(err => {
      console.error(err);
      toast('Error generando el PDF', 'error');
    });
  }

  // ---------- Modal helpers ----------
  function openModal(id) {
    document.querySelectorAll('.modal').forEach(m => m.hidden = true);
    $(id).hidden = false;
    if (id === 'modalSaved') renderSavedList();
  }
  function closeModals() {
    document.querySelectorAll('.modal').forEach(m => m.hidden = true);
  }

  // ---------- Toast ----------
  let toastTimer;
  function toast(msg, type = 'info', duration = 2400) {
    const el = $('toast');
    el.textContent = msg;
    el.className = `toast ${type === 'error' ? 'toast--error' : type === 'success' ? 'toast--success' : ''}`;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, duration);
  }

  // ---------- Helpers ----------
  function formatMoney(n) {
    return new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(n || 0);
  }
  function escapeHtml(s) {
    return String(s ?? '').replace(/[&<>"']/g, ch => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }
  function escapeAttr(s) { return escapeHtml(s); }

  // ---------- KILLER FEATURE PRO: Mensaje de cierre IA ----------
  // Genera con Claude un mensaje personalizado para enviar el presupuesto
  // por email o WhatsApp. Reduce 10 min de redacción por envío.
  async function generateClosingMessage(channel = 'email') {
    if (!isPro()) {
      toast('"Mensaje de cierre IA" es exclusivo del plan Pro/Lifetime.', 'error', 4500);
      return;
    }
    const apiKey = (localStorage.getItem(STORAGE_KEYS.apiKey) || '').trim();
    if (!apiKey.startsWith('sk-ant-')) {
      toast('Configura tu Anthropic API key en ⚙ Mi negocio para usar esta función.', 'error', 4500);
      openModal('modalSettings');
      return;
    }
    if (!state.cliente.nombre.trim()) {
      toast('Pon al menos el nombre del cliente antes de generar el mensaje.', 'error');
      return;
    }
    if (state.conceptos.filter(c => c.descripcion).length === 0) {
      toast('Añade al menos un concepto al presupuesto.', 'error');
      return;
    }

    const totals = computeTotals();
    const conceptosTxt = state.conceptos
      .filter(c => c.descripcion)
      .map(c => `- ${c.descripcion} (${formatMoney((c.cantidad || 0) * (c.precio || 0))})`)
      .join('\n');

    const tone = {
      email: 'profesional, cercano y claro. Estructura: saludo, contexto, resumen del presupuesto, llamada a la acción, despedida cordial. Entre 80 y 130 palabras.',
      whatsapp: 'cercano y directo, como mensaje de WhatsApp. Sin saludos formales largos. Frases cortas. Sin firma. Entre 40 y 70 palabras. Usa máximo 1-2 emojis sutiles.',
      formal: 'muy formal, registro de empresa a empresa, B2B. Estructura clásica de carta comercial. Entre 100 y 150 palabras.'
    }[channel] || 'profesional y claro';

    const userPrompt = `Escribe un mensaje de envío del presupuesto siguiendo este tono: ${tone}.

DATOS:
- Mi nombre/empresa: ${state.business.nombre || 'Cotee'}
- Cliente: ${state.cliente.nombre}
- Número de presupuesto: ${state.numero}
- Total: ${formatMoney(totals.total)}
- Validez: ${state.validez} días
- Conceptos:
${conceptosTxt}

REGLAS:
- Lenguaje: español de España.
- Personaliza usando el nombre del cliente.
- No inventes información que no te he dado.
- No incluyas líneas vacías al inicio o final.
- Si es email: incluye asunto en formato "Asunto: ..." en la primera línea, luego salto de línea, luego cuerpo.
- No uses markdown.
- Devuelve ÚNICAMENTE el texto del mensaje, nada más.`;

    const modal = $('modalClosing');
    const output = $('closingOutput');
    const channelBtns = [...modal.querySelectorAll('[data-channel-btn]')];
    output.value = '';
    output.placeholder = '🧠 Claude está escribiendo tu mensaje...';
    channelBtns.forEach(b => {
      b.classList.toggle('is-active', b.dataset.channelBtn === channel);
      b.disabled = true;
    });

    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true'
        },
        body: JSON.stringify({
          model: 'claude-haiku-4-5-20251001',
          max_tokens: 800,
          messages: [{ role: 'user', content: userPrompt }]
        })
      });
      if (!response.ok) {
        const err = await response.text();
        throw new Error(`API ${response.status}: ${err.slice(0, 120)}`);
      }
      const data = await response.json();
      const text = data.content?.[0]?.text || '';
      output.value = text.trim();
    } catch (err) {
      output.value = '';
      output.placeholder = `❌ Error: ${err.message.slice(0, 150)}`;
      toast('No se pudo generar el mensaje. Revisa tu API key.', 'error', 4500);
    } finally {
      channelBtns.forEach(b => { b.disabled = false; });
    }
  }

  function copyClosingMessage() {
    const text = $('closingOutput').value;
    if (!text) return toast('Genera primero el mensaje', 'error');
    navigator.clipboard.writeText(text).then(() => {
      toast('Mensaje copiado al portapapeles ✓', 'success');
    });
  }

  function sendClosingViaEmail() {
    const text = $('closingOutput').value;
    if (!text) return toast('Genera primero el mensaje', 'error');
    const lines = text.split('\n');
    let subject = `Presupuesto Nº ${state.numero}`;
    let body = text;
    if (lines[0].toLowerCase().startsWith('asunto:')) {
      subject = lines[0].replace(/^asunto:\s*/i, '').trim();
      body = lines.slice(1).join('\n').trim();
    }
    const email = state.cliente.email || '';
    const url = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = url;
  }

  function sendClosingViaWhatsApp() {
    const text = $('closingOutput').value;
    if (!text) return toast('Genera primero el mensaje', 'error');
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  }

  function openClosingModal() {
    if (!isPro()) {
      toast('"Mensaje de cierre IA" es solo para Pro/Lifetime', 'error', 4000);
      return;
    }
    $('closingOutput').value = '';
    $('closingOutput').placeholder = 'Pulsa "Generar" para que Claude escriba el mensaje por ti.';
    openModal('modalClosing');
  }

  // ---------- Backup: Export / Import datos ----------
  // Permite al usuario hacer un backup completo de sus datos como JSON
  // y restaurarlo en otro navegador/dispositivo. Mientras no hay backend.
  function exportAllData() {
    const data = {
      version: 1,
      exportedAt: new Date().toISOString(),
      business: localStorage.getItem(STORAGE_KEYS.business),
      saved: localStorage.getItem(STORAGE_KEYS.saved),
      usage: localStorage.getItem(STORAGE_KEYS.usage),
      plan: localStorage.getItem(STORAGE_KEYS.plan),
      template: localStorage.getItem(STORAGE_KEYS.template),
      counter: localStorage.getItem(`cotee_counter_${new Date().getFullYear()}`)
      // NOTA: NO exportamos la API key de Anthropic por seguridad
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cotee-backup-${new Date().toISOString().slice(0,10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast('Backup descargado ✓', 'success');
  }

  function importAllData(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        if (data.version !== 1) {
          toast('Formato de backup no compatible', 'error', 4000);
          return;
        }
        if (!confirm('¿Restaurar este backup? Se sobrescribirán tus datos actuales en este navegador (excepto la API key).')) return;

        if (data.business) localStorage.setItem(STORAGE_KEYS.business, data.business);
        if (data.saved) localStorage.setItem(STORAGE_KEYS.saved, data.saved);
        if (data.usage) localStorage.setItem(STORAGE_KEYS.usage, data.usage);
        if (data.plan) localStorage.setItem(STORAGE_KEYS.plan, data.plan);
        if (data.template) localStorage.setItem(STORAGE_KEYS.template, data.template);
        if (data.counter) localStorage.setItem(`cotee_counter_${new Date().getFullYear()}`, data.counter);

        toast('Backup restaurado ✓ Recargando página…', 'success', 2000);
        setTimeout(() => location.reload(), 1500);
      } catch (err) {
        console.error(err);
        toast('Error: el archivo no es un backup válido de Cotee', 'error', 4000);
      }
    };
    reader.readAsText(file);
  }

  // ---------- Bind events ----------
  function bindEvents() {
    // Cliente
    $('clienteNombre').addEventListener('input', e => { state.cliente.nombre = e.target.value; render(); });
    $('clienteNif').addEventListener('input', e => { state.cliente.nif = e.target.value; render(); });
    $('clienteDireccion').addEventListener('input', e => { state.cliente.direccion = e.target.value; render(); });
    $('clienteEmail').addEventListener('input', e => { state.cliente.email = e.target.value; render(); });

    // Datos del presupuesto
    $('iva').addEventListener('change', e => { state.iva = parseFloat(e.target.value); render(); });
    $('irpf').addEventListener('change', e => { state.irpf = parseFloat(e.target.value); render(); });
    $('descuento').addEventListener('input', e => { state.descuento = parseFloat(e.target.value) || 0; render(); });
    $('numero').addEventListener('input', e => { state.numero = e.target.value; render(); });
    $('fecha').addEventListener('change', e => { state.fecha = e.target.value; render(); });
    $('validez').addEventListener('input', e => { state.validez = parseInt(e.target.value, 10) || 30; render(); });
    $('notas').addEventListener('input', e => { state.notas = e.target.value; render(); });

    // Acciones
    $('btnAddConcepto').addEventListener('click', () => addConcepto());
    $('btnGenerateAI').addEventListener('click', generateWithAI);
    $('btnSave').addEventListener('click', saveDraft);
    $('btnExport').addEventListener('click', exportPDF);
    $('btnSettings').addEventListener('click', () => { fillSettingsModal(); openModal('modalSettings'); });
    $('btnSaved').addEventListener('click', () => openModal('modalSaved'));
    $('btnSaveSettings').addEventListener('click', readSettingsModal);
    $('btnClosing').addEventListener('click', openClosingModal);

    // Activación / desactivación de plan
    const btnActivate = $('btnActivateCode');
    if (btnActivate) btnActivate.addEventListener('click', () => {
      applyActivationCode($('activationCode').value);
      $('activationCode').value = '';
      fillSettingsModal();
    });
    const btnDeactivate = $('btnDeactivatePlan');
    if (btnDeactivate) btnDeactivate.addEventListener('click', deactivatePlan);

    // Export / Import datos
    const btnExp = $('btnExportData');
    if (btnExp) btnExp.addEventListener('click', exportAllData);
    const inpImp = $('inputImportData');
    if (inpImp) inpImp.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) importAllData(file);
      e.target.value = ''; // reset para permitir re-importar el mismo archivo
    });

    // Plantillas PDF
    document.querySelectorAll('[data-template-btn]').forEach(b => {
      b.addEventListener('click', () => setTemplate(b.dataset.templateBtn));
    });

    // Modal "Mensaje de cierre IA"
    document.querySelectorAll('[data-channel-btn]').forEach(b => {
      b.addEventListener('click', () => generateClosingMessage(b.dataset.channelBtn));
    });
    const btnCopy = $('btnCopyClosing');
    if (btnCopy) btnCopy.addEventListener('click', copyClosingMessage);
    const btnEmail = $('btnSendEmail');
    if (btnEmail) btnEmail.addEventListener('click', sendClosingViaEmail);
    const btnWA = $('btnSendWA');
    if (btnWA) btnWA.addEventListener('click', sendClosingViaWhatsApp);

    // Cerrar modales
    document.querySelectorAll('[data-close-modal]').forEach(el => el.addEventListener('click', closeModals));
    document.querySelectorAll('.modal').forEach(m => {
      m.addEventListener('click', e => { if (e.target === m) closeModals(); });
    });

    // Atajos teclado
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') closeModals();
      if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); saveDraft(); }
    });
  }

  // ---------- Go ----------
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
