import {
  IncidentCategory,
  RoadIncident,
  RouteSafetySummary,
  RouteSafetyVote,
  SafetyLevel,
} from '../types';

const HOURS_24_MS = 24 * 60 * 60 * 1000;
const HOURS_6_MS = 6 * 60 * 60 * 1000;
const HOURS_2_MS = 2 * 60 * 60 * 1000;

function getRecencyWeight(createdAt?: string): number {
  if (!createdAt) return 0.7;
  const ageMs = Math.max(0, Date.now() - new Date(createdAt).getTime());
  if (Number.isNaN(ageMs)) return 0.7;
  if (ageMs <= HOURS_2_MS) return 1.0;
  if (ageMs <= HOURS_6_MS) return 0.65;
  if (ageMs <= HOURS_24_MS) return 0.3;
  return 0.1;
}

export function calculateRouteSafety(
  incidents: RoadIncident[],
  votes: RouteSafetyVote[],
): RouteSafetySummary {
  const activeIncidents = incidents.filter((inc) => inc.estado !== 'resuelto');
  const recentVotes = votes.filter((v) => {
    const age = Date.now() - new Date(v.createdAt).getTime();
    return !Number.isNaN(age) && age <= HOURS_6_MS;
  });

  // Puntaje base de riesgo: 0 = totalmente segura, >= 55 = rojo
  let riskScore = 0;
  let criticalCount = 0;

  for (const inc of activeIncidents) {
    const weight = getRecencyWeight(inc.createdAt);
    const severityScore =
      inc.nivelRiesgo === 'alto' ? 32 : inc.nivelRiesgo === 'medio' ? 16 : 7;
    riskScore += severityScore * weight;
    if (inc.nivelRiesgo === 'alto') {
      criticalCount += 1;
    }
  }

  for (const vote of recentVotes) {
    const weight = getRecencyWeight(vote.createdAt);
    if (vote.nivel === 'rojo') riskScore += 22 * weight;
    else if (vote.nivel === 'amarillo') riskScore += 11 * weight;
    else riskScore = Math.max(0, riskScore - 9 * weight);
  }

  const clampedScore = Math.round(Math.max(0, Math.min(100, riskScore)));

  let nivel: SafetyLevel = 'verde';
  let etiqueta = 'Ruta Segura';
  let descripcion =
    'Sin incidentes críticos vigentes; circulación fluida con precaución habitual.';

  if (clampedScore >= 46 || criticalCount >= 2) {
    nivel = 'rojo';
    etiqueta = 'Ruta Peligrosa';
    descripcion = `${activeIncidents.length} reporte(s) activo(s) con riesgo alto vigente. Extrema precauciones o resguárdate en un parador.`;
  } else if (clampedScore >= 18 || activeIncidents.length >= 1) {
    nivel = 'amarillo';
    etiqueta = 'Precaución en Ruta';
    descripcion = `${activeIncidents.length} reporte(s) activo(s) o alertas comunitarias vigentes. Modera tu velocidad.`;
  }

  return {
    nivel,
    etiqueta,
    descripcion,
    puntaje: clampedScore,
    reportesActivos: activeIncidents.length,
    reportesCriticos: criticalCount,
    votosRecientes: recentVotes.length,
  };
}

export const INCIDENT_CATEGORY_META: Record<
  IncidentCategory,
  { label: string; emoji: string }
> = {
  neblina: { label: 'Neblina', emoji: '🌫️' },
  accidente: { label: 'Accidente', emoji: '💥' },
  obra: { label: 'Obra vial', emoji: '🚧' },
  bloqueo: { label: 'Bloqueo', emoji: '⛔' },
  seguridad: { label: 'Seguridad', emoji: '🚨' },
  clima: { label: 'Lluvia / Clima', emoji: '🌧️' },
  otro: { label: 'Aviso vial', emoji: '⚠️' },
};
