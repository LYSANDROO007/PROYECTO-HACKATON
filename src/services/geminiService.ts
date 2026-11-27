import { EMERGENCY_CHANNELS, SAFETY_PROTOCOLS } from '../data/auxilioSeed';
import { INITIAL_ROAD_INCIDENTS } from '../data/corridorPueblaOrizaba';
import { EVENTOS_SEED } from '../data/eventosSeed';
import { TRAMITES_SEED } from '../data/tramitesSeed';
import { AssistantResponse, IncidentCategory } from '../types';
import { storageService } from './storageService';

const GEMINI_ENDPOINT =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';

const SYSTEM_PROMPT = `Eres el asistente ciudadano empático, claro y conciso de RutaContigo para el corredor Puebla–Orizaba (ODS 10: Reducción de las desigualdades).
Reglas obligatorias de salida:
1. Usa español de México (es-MX), cercano, respetuoso y sin tecnicismos legales ni burocráticos.
2. Usa oraciones cortas y pasos numerados claros (1., 2., 3.).
3. Nunca inventes números de emergencia ni direcciones falsas; si no conoces una oficina exacta, recomienda acudir a Presidencia Municipal, DIF o módulos oficiales.
4. Optimiza la redacción para ser leída en voz alta por TTS: evita Markdown complejo, asteriscos o símbolos raros.`;

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

async function callGemini(prompt: string): Promise<string | null> {
  const apiKey = storageService.getGeminiApiKey();
  if (!apiKey) return null;

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 14000);

  try {
    const response = await fetch(`${GEMINI_ENDPOINT}?key=${encodeURIComponent(apiKey)}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      signal: controller.signal,
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: SYSTEM_PROMPT }],
        },
        contents: [
          {
            role: 'user',
            parts: [{ text: prompt }],
          },
        ],
        generationConfig: {
          temperature: 0.35,
          maxOutputTokens: 600,
        },
      }),
    });

    if (!response.ok) {
      return null;
    }

    const data = (await response.json()) as {
      candidates?: Array<{
        content?: {
          parts?: Array<{ text?: string }>;
        };
      }>;
    };

    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    return rawText || null;
  } catch {
    return null;
  } finally {
    window.clearTimeout(timeout);
  }
}

export function adaptForVoice(text: string): string {
  const clean = text.replace(/[*_`#>-]/g, ' ').replace(/\s+/g, ' ').trim();
  const words = clean.split(' ');
  if (words.length <= 58) return clean;
  return `${words.slice(0, 56).join(' ')}...`;
}

function buildLocalIntelligentAnswer(query: string): Omit<AssistantResponse, 'origen'> {
  const q = normalize(query);

  if (
    q.includes('emergencia') ||
    q.includes('auxilio') ||
    q.includes('accidente') ||
    q.includes('ambulancia') ||
    q.includes('911') ||
    q.includes('capufe') ||
    q.includes('peligro')
  ) {
    const canales = EMERGENCY_CHANNELS.slice(0, 4)
      .map((c) => `${c.nombre}: marca ${c.numero}`)
      .join('. ');
    return {
      textoPantalla: `Canales inmediatos de auxilio en el corredor Puebla–Orizaba:\n1. Emergencias generales: 911\n2. Auxilio en autopista CAPUFE: 074\n3. Ángeles Verdes (asistencia mecánica): 078\n4. Cruz Roja: 065`,
      textoVoz: `Para auxilio inmediato en el corredor Puebla Orizaba: ${canales}. Si estás en carretera, oríllate y enciende tus intermitentes.`,
      pasos: [
        'Ubícate en una zona segura o parador iluminado.',
        'Marca 911 para emergencias médicas o policiales, o 074 para CAPUFE en autopista.',
        'Ten a la mano el kilómetro o municipio donde te encuentras.',
      ],
    };
  }

  if (
    q.includes('ruta') ||
    q.includes('neblina') ||
    q.includes('maltrata') ||
    q.includes('carretera') ||
    q.includes('trafico') ||
    q.includes('obra') ||
    q.includes('esperanza') ||
    q.includes('orizaba')
  ) {
    const maltrataAlert = INITIAL_ROAD_INCIDENTS[0];
    const protNeblina = SAFETY_PROTOCOLS[0];
    return {
      textoPantalla: `Estado actual del corredor Puebla–Orizaba:\n• ${maltrataAlert.tramo}: ${maltrataAlert.tipoIncidencia}.\n• Recomendación: ${maltrataAlert.accionPreventiva}\n• Paradores seguros: Acatzingo (km 49) y Esperanza (km 98).`,
      textoVoz: `Atención en el corredor Puebla Orizaba: hay ${maltrataAlert.tipoIncidencia} en ${maltrataAlert.tramo}. ${maltrataAlert.accionPreventiva}`,
      pasos: protNeblina.pasos,
    };
  }

  if (
    q.includes('evento') ||
    q.includes('jornada') ||
    q.includes('feria') ||
    q.includes('taller') ||
    q.includes('comunidad')
  ) {
    const ev =
      EVENTOS_SEED.find(
        (e) =>
          q.includes(normalize(e.municipio)) ||
          q.includes(normalize(e.categoria)) ||
          normalize(e.titulo).split(' ').some((w) => w.length > 4 && q.includes(w)),
      ) || EVENTOS_SEED[0];

    return {
      textoPantalla: `Evento comunitario recomendado: ${ev.titulo}\n• Qué es: ${ev.que}\n• Cuándo: ${ev.cuando}\n• Dónde: ${ev.donde}\n• Cómo participar: ${ev.comoParticipar}`,
      textoVoz: ev.resumenVoz,
      pasos: ev.queLlevar,
    };
  }

  const matchedTramite = TRAMITES_SEED.find((t) => {
    const titleWords = normalize(t.titulo).split(' ');
    const cat = normalize(t.categoria);
    return (
      q.includes(cat) ||
      titleWords.some((w) => w.length > 3 && q.includes(w)) ||
      (q.includes('discapacidad') && t.id.includes('crenaped')) ||
      (q.includes('mayor') && t.id.includes('pension')) ||
      (q.includes('medico') && t.id.includes('imss')) ||
      (q.includes('hospital') && t.id.includes('imss')) ||
      (q.includes('escuela') && t.id.includes('beca'))
    );
  });

  if (matchedTramite) {
    const loc = matchedTramite.dondeRealizarlo[0];
    return {
      textoPantalla: `${matchedTramite.titulo}\n${matchedTramite.resumenCiudadano}\n\nPasos clave:\n${matchedTramite.pasos
        .map((p, idx) => `${idx + 1}. ${p}`)
        .join('\n')}\n\nMódulo sugerido: ${loc.nombre} (${loc.direccion}).`,
      textoVoz: matchedTramite.resumenVoz,
      pasos: matchedTramite.pasos,
    };
  }

  return {
    textoPantalla: `Guía ciudadana RutaContigo para "${query}":\n1. Identifica tu trámite o apoyo en la pestaña Trámites (actas, pensión, becas, salud o credencial de discapacidad).\n2. Prepara identificación oficial, CURP y comprobante de domicilio.\n3. Consulta en el módulo DIF o Presidencia Municipal de Puebla, Amozoc, Acatzingo, Esperanza u Orizaba.`,
    textoVoz: `Para tu consulta sobre ${query}, revisa la sección de Trámites en RutaContigo. Ten listos tu CURP, identificación y comprobante de domicilio, y acude al módulo municipal o DIF más cercano en el corredor Puebla Orizaba.`,
    pasos: [
      'Reúne identificación oficial, CURP y comprobante de domicilio.',
      'Revisa en la sección Trámites la oficina más cercana a tu municipio.',
      'Si necesitas auxilio en camino, entra a Canales de Auxilio o marca 911.',
    ],
  };
}

function buildLocalIncidentSummary(reportText: string): {
  categoria: IncidentCategory;
  tipoIncidencia: string;
  tramo: string;
  nivelRiesgo: 'alto' | 'medio' | 'bajo';
  accionPreventiva: string;
} {
  const q = normalize(reportText);
  let categoria: IncidentCategory = 'otro';
  let tipoIncidencia = 'Incidencia vial reportada';
  let nivelRiesgo: 'alto' | 'medio' | 'bajo' = 'medio';
  let accionPreventiva =
    'Disminuya su velocidad, encienda intermitentes y mantenga distancia segura.';

  if (q.includes('neblina') || q.includes('niebla')) {
    categoria = 'neblina';
    tipoIncidencia = 'Neblina o baja visibilidad en ruta';
    nivelRiesgo = 'alto';
    accionPreventiva =
      'Use luces bajas y faros de niebla, baje a 40 km/h o espere en el parador seguro de Esperanza.';
  } else if (q.includes('lluvia') || q.includes('granizo') || q.includes('viento')) {
    categoria = 'clima';
    tipoIncidencia = 'Lluvia intensa o pavimento resbaloso';
    nivelRiesgo = 'medio';
    accionPreventiva = 'Aumente su distancia de frenado y evite maniobras bruscas.';
  } else if (q.includes('choque') || q.includes('accidente') || q.includes('volcadura')) {
    categoria = 'accidente';
    tipoIncidencia = 'Accidente vial en carretera';
    nivelRiesgo = 'alto';
    accionPreventiva =
      'Deténgase en zona segura y llame al 074 (CAPUFE) o al 911 antes de continuar.';
  } else if (q.includes('bloqueo') || q.includes('cierre') || q.includes('deslave')) {
    categoria = 'bloqueo';
    tipoIncidencia = 'Bloqueo o cierre parcial de vía';
    nivelRiesgo = 'alto';
    accionPreventiva = 'Busque resguardo en caseta o parador seguro y consulte rutas alternas.';
  } else if (q.includes('asalto') || q.includes('seguridad') || q.includes('sospech')) {
    categoria = 'seguridad';
    tipoIncidencia = 'Alerta de seguridad en tramo';
    nivelRiesgo = 'alto';
    accionPreventiva = 'Evite detenerse en zonas oscuras y reporte de inmediato al 911.';
  } else if (q.includes('obra') || q.includes('bache') || q.includes('trafico') || q.includes('carril')) {
    categoria = 'obra';
    tipoIncidencia = 'Obra vial o tránsito lento';
    nivelRiesgo = 'medio';
    accionPreventiva = 'Incorpórese con anticipación al carril libre y considere 15 minutos extra.';
  } else if (q.includes('libre') || q.includes('despejado') || q.includes('fluido')) {
    categoria = 'otro';
    tipoIncidencia = 'Tránsito fluido / aviso informativo';
    nivelRiesgo = 'bajo';
    accionPreventiva = 'Mantenga velocidad moderada y respete señalamientos.';
  }

  let tramo = 'Corredor Puebla–Orizaba';
  if (q.includes('maltrata') || q.includes('cumbres')) tramo = 'Cumbres de Maltrata (km 112)';
  else if (q.includes('esperanza')) tramo = 'Esperanza (km 98)';
  else if (q.includes('acatzingo')) tramo = 'Acatzingo (km 49)';
  else if (q.includes('amozoc')) tramo = 'Amozoc (km 19)';
  else if (q.includes('orizaba')) tramo = 'Orizaba (km 145)';
  else if (q.includes('puebla')) tramo = 'Salida Puebla (km 0–15)';

  return { categoria, tipoIncidencia, tramo, nivelRiesgo, accionPreventiva };
}

export const geminiService = {
  async askAssistant(query: string, isOnline: boolean): Promise<AssistantResponse> {
    const local = buildLocalIntelligentAnswer(query);

    if (!isOnline) {
      return {
        ...local,
        origen: 'encolado_offline',
        aviso:
          'Sin conexión: consulta guardada en la cola de sincronización y respuesta preliminar cargada desde guías locales.',
      };
    }

    const apiKey = storageService.getGeminiApiKey();
    if (!apiKey) {
      return {
        ...local,
        origen: 'local_fallback',
        aviso:
          'Modo guía local activo. Para respuestas ampliadas con Gemini, agrega tu clave en Ajustes.',
      };
    }

    const prompt = `Consulta ciudadana del usuario: "${query}".
Responde con:
1) Explicación sencilla en máximo 2 oraciones.
2) Pasos numerados claros (máximo 4 pasos).
3) A dónde acudir o qué número marcar en el corredor Puebla–Orizaba si aplica.`;

    const aiText = await callGemini(prompt);
    if (!aiText) {
      return {
        ...local,
        origen: 'local_fallback',
        aviso:
          'No se pudo contactar a Gemini en este momento; se muestra la guía local verificada.',
      };
    }

    return {
      textoPantalla: aiText,
      textoVoz: adaptForVoice(aiText),
      origen: 'gemini',
    };
  },

  async simplifyProcedure(query: string, isOnline: boolean): Promise<AssistantResponse> {
    const local = buildLocalIntelligentAnswer(query);

    if (!isOnline) {
      return {
        ...local,
        origen: 'encolado_offline',
        aviso:
          'Sin conexión: solicitud de simplificación guardada en la cola diferida y guía preliminar cargada localmente.',
      };
    }

    const apiKey = storageService.getGeminiApiKey();
    if (!apiKey) {
      return {
        ...local,
        origen: 'local_fallback',
        aviso: 'Respuesta generada desde el catálogo ciudadano offline (sin clave Gemini configurada).',
      };
    }

    const prompt = `Simplifica el siguiente trámite o convocatoria en México/Puebla para una persona adulta mayor o con baja experiencia en trámites:
"${query}"
Entrega:
- Qué es en una sola frase sencilla.
- Lista numerada de requisitos indispensables.
- Pasos claros para realizarlo en el corredor Puebla–Orizaba.`;

    const aiText = await callGemini(prompt);
    if (!aiText) {
      return {
        ...local,
        origen: 'local_fallback',
        aviso: 'Gemini no respondió; usando motor inteligente local de RutaContigo.',
      };
    }

    return {
      textoPantalla: aiText,
      textoVoz: adaptForVoice(aiText),
      origen: 'gemini',
    };
  },

  async generateStepByStepGuide(topic: string, isOnline: boolean): Promise<AssistantResponse> {
    return this.simplifyProcedure(`Guía paso a paso sobre ${topic}`, isOnline);
  },

  async summarizeRoadReport(reportText: string, isOnline: boolean): Promise<AssistantResponse> {
    const localStructured = buildLocalIncidentSummary(reportText);

    if (!isOnline) {
      return {
        textoPantalla: `Reporte registrado localmente:\n• Tipo: ${localStructured.tipoIncidencia}\n• Tramo: ${localStructured.tramo}\n• Riesgo: ${localStructured.nivelRiesgo.toUpperCase()}\n• Acción preventiva: ${localStructured.accionPreventiva}`,
        textoVoz: `Reporte en ${localStructured.tramo}: ${localStructured.tipoIncidencia}. ${localStructured.accionPreventiva}`,
        origen: 'encolado_offline',
        incidenteEstructurado: localStructured,
        aviso:
          'Sin conexión: reporte guardado en la cola de sincronización para procesarse con Gemini al volver la señal.',
      };
    }

    const apiKey = storageService.getGeminiApiKey();
    if (!apiKey) {
      return {
        textoPantalla: `Reporte vial resumido:\n• Tipo: ${localStructured.tipoIncidencia}\n• Tramo: ${localStructured.tramo}\n• Riesgo: ${localStructured.nivelRiesgo.toUpperCase()}\n• Acción preventiva: ${localStructured.accionPreventiva}`,
        textoVoz: `Alerta en ${localStructured.tramo}: ${localStructured.tipoIncidencia}. ${localStructured.accionPreventiva}`,
        origen: 'local_fallback',
        incidenteEstructurado: localStructured,
        aviso: 'Resumen estructurado generado con analizador local.',
      };
    }

    const prompt = `Resume este reporte vial del corredor Puebla–Orizaba estrictamente en JSON válido con las llaves exactas:
{"categoria": "neblina" | "accidente" | "obra" | "bloqueo" | "seguridad" | "clima" | "otro", "tipoIncidencia": string, "tramo": string, "nivelRiesgo": "alto" | "medio" | "bajo", "accionPreventiva": string}
No incluyas texto fuera del JSON. Reporte: "${reportText}"`;

    const aiText = await callGemini(prompt);
    if (aiText) {
      try {
        const jsonMatch = aiText.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]) as {
            categoria?: IncidentCategory;
            tipoIncidencia?: string;
            tramo?: string;
            nivelRiesgo?: 'alto' | 'medio' | 'bajo';
            accionPreventiva?: string;
          };
          const structured = {
            categoria: parsed.categoria || localStructured.categoria,
            tipoIncidencia: parsed.tipoIncidencia || localStructured.tipoIncidencia,
            tramo: parsed.tramo || localStructured.tramo,
            nivelRiesgo:
              parsed.nivelRiesgo === 'alto' ||
              parsed.nivelRiesgo === 'medio' ||
              parsed.nivelRiesgo === 'bajo'
                ? parsed.nivelRiesgo
                : localStructured.nivelRiesgo,
            accionPreventiva: parsed.accionPreventiva || localStructured.accionPreventiva,
          };

          return {
            textoPantalla: `Reporte analizado por IA:\n• Incidencia: ${structured.tipoIncidencia}\n• Tramo: ${structured.tramo}\n• Nivel de riesgo: ${structured.nivelRiesgo.toUpperCase()}\n• Acción preventiva: ${structured.accionPreventiva}`,
            textoVoz: `Alerta en ${structured.tramo}: ${structured.tipoIncidencia}. ${structured.accionPreventiva}`,
            origen: 'gemini',
            incidenteEstructurado: structured,
          };
        }
      } catch {
        // Usar respaldo local si el JSON de Gemini viene incompleto
      }
    }

    return {
      textoPantalla: `Reporte resumido:\n• Tipo: ${localStructured.tipoIncidencia}\n• Tramo: ${localStructured.tramo}\n• Riesgo: ${localStructured.nivelRiesgo.toUpperCase()}\n• Acción preventiva: ${localStructured.accionPreventiva}`,
      textoVoz: `Alerta en ${localStructured.tramo}: ${localStructured.tipoIncidencia}. ${localStructured.accionPreventiva}`,
      origen: 'local_fallback',
      incidenteEstructurado: localStructured,
    };
  },

  async organizeCommunityEvent(rawNotice: string, isOnline: boolean): Promise<AssistantResponse> {
    if (!isOnline || !storageService.getGeminiApiKey()) {
      const local = buildLocalIntelligentAnswer(`evento ${rawNotice}`);
      return {
        ...local,
        origen: isOnline ? 'local_fallback' : 'encolado_offline',
        aviso: isOnline
          ? 'Organización básica generada localmente (sin clave Gemini configurada).'
          : 'Sin conexión: aviso guardado en la cola diferida.',
      };
    }

    const prompt = `Ordena el siguiente aviso comunitario en:
Datos básicos: Qué, Cuándo, Dónde, Para qué.
Datos complementarios: Qué llevar, Requisitos, Apoyos disponibles, Cómo participar.
Texto del aviso: "${rawNotice}"`;

    const aiText = await callGemini(prompt);
    if (!aiText) {
      const local = buildLocalIntelligentAnswer(`evento ${rawNotice}`);
      return { ...local, origen: 'local_fallback' };
    }

    return {
      textoPantalla: aiText,
      textoVoz: adaptForVoice(aiText),
      origen: 'gemini',
    };
  },
};
