export type FontSizePreference = 'normal' | 'grande';
export type SpeechRatePreference = 'lenta' | 'normal' | 'rapida';

export interface AccessibilitySettings {
  highContrastDark: boolean;
  fontSize: FontSizePreference;
  speechRate: SpeechRatePreference;
  autoReadAudio: boolean;
  useSimulatedGps: boolean;
}

export interface UserProfile {
  name: string;
  community: string;
  registeredAt: string;
  isGuest: boolean;
}

export interface TramiteLocation {
  nombre: string;
  municipio: string;
  direccion: string;
  horario: string;
  referencia: string;
  lat: number;
  lng: number;
  nodeId: string;
}

export interface Tramite {
  id: string;
  titulo: string;
  categoria: 'Identidad' | 'Bienestar' | 'Salud' | 'Educación' | 'Inclusión';
  resumenCiudadano: string;
  resumenVoz: string;
  pasos: string[];
  requisitos: string[];
  costo: string;
  dondeRealizarlo: TramiteLocation[];
}

export interface CommunityEvent {
  id: string;
  titulo: string;
  municipio: string;
  categoria: string;
  que: string;
  cuando: string;
  donde: string;
  lat: number;
  lng: number;
  nodeId: string;
  paraQue: string;
  queLlevar: string[];
  requisitos: string[];
  apoyos: string[];
  comoParticipar: string;
  resumenVoz: string;
}

export interface EmergencyChannel {
  id: string;
  nombre: string;
  numero: string;
  telHref: string;
  cobertura: string;
  descripcion: string;
  prioritario?: boolean;
}

export interface SafetyProtocol {
  id: string;
  titulo: string;
  tipo: 'salud' | 'resguardo';
  nivel: 'critico' | 'preventivo';
  resumenVoz: string;
  pasos: string[];
  ubicacionesSeguras?: string[];
}

export interface EmergencyManual {
  id: string;
  titulo: string;
  categoria: 'mecanica' | 'llantas' | 'frenos' | 'electrico';
  urgencia: 'alta' | 'media';
  tiempoLectura: string;
  resumenCorto: string;
  resumenVoz: string;
  queNoHacer: string;
  pasos: string[];
  cuandoPedirAyuda: string;
}

export type SafePlaceType = 'gasolinera' | 'estacion_servicio' | 'restaurante';

export interface SafePlace {
  id: string;
  nombre: string;
  tipo: SafePlaceType;
  tramo: string;
  km: number;
  direccion: string;
  horario: string;
  servicios: string[];
  lat: number;
  lng: number;
  nodeId: string;
}

export interface CorridorNode {
  id: string;
  nombre: string;
  km: number;
  lat: number;
  lng: number;
  tiempoMinDesdePuebla: number;
  tipo: 'ciudad' | 'cabecera' | 'riesgo';
  descripcion: string;
}

export interface CorridorPOI {
  id: string;
  nombre: string;
  tipo: 'salud' | 'tramite' | 'resguardo' | 'parador';
  lat: number;
  lng: number;
  municipio: string;
  detalle: string;
}

export type IncidentCategory =
  | 'neblina'
  | 'accidente'
  | 'obra'
  | 'bloqueo'
  | 'seguridad'
  | 'clima'
  | 'otro';

export interface RoadIncident {
  id: string;
  categoria: IncidentCategory;
  tipoIncidencia: string;
  tramo: string;
  nivelRiesgo: 'alto' | 'medio' | 'bajo';
  accionPreventiva: string;
  lat: number;
  lng: number;
  reportadoHace: string;
  createdAt: string;
  estado?: 'activo' | 'resuelto';
}

export type SafetyLevel = 'verde' | 'amarillo' | 'rojo';

export interface RouteSafetyVote {
  id: string;
  nivel: SafetyLevel;
  tramo: string;
  comentario?: string;
  createdAt: string;
}

export interface RouteSafetySummary {
  nivel: SafetyLevel;
  etiqueta: string;
  descripcion: string;
  puntaje: number;
  reportesActivos: number;
  reportesCriticos: number;
  votosRecientes: number;
}

export interface NavigationStep {
  id: string;
  tramo: string;
  indicacion: string;
  distanciaKm: number;
  tiempoRestanteMin: number;
  alerta?: string;
}

export interface RouteNavigationIntent {
  destinationName: string;
  destinationAddress: string;
  lat: number;
  lng: number;
  nodeId?: string;
  autoStart?: boolean;
}

export type OfflineQueueItemType = 'consulta' | 'reporte_ruta';
export type OfflineQueueStatus = 'pending' | 'syncing' | 'synced';

export interface OfflineQueueItem {
  id: string;
  type: OfflineQueueItemType;
  payload: string;
  context?: string;
  createdAt: string;
  status: OfflineQueueStatus;
  aiResponse?: string;
  structuredIncident?: {
    categoria?: IncidentCategory;
    tipoIncidencia: string;
    tramo: string;
    nivelRiesgo: 'alto' | 'medio' | 'bajo';
    accionPreventiva: string;
  };
  syncedAt?: string;
}

export interface AssistantResponse {
  textoPantalla: string;
  textoVoz: string;
  pasos?: string[];
  origen: 'gemini' | 'local_offline' | 'local_fallback' | 'encolado_offline';
  incidenteEstructurado?: {
    categoria?: IncidentCategory;
    tipoIncidencia: string;
    tramo: string;
    nivelRiesgo: 'alto' | 'medio' | 'bajo';
    accionPreventiva: string;
  };
  aviso?: string;
}

export interface ToastMessage {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  message: string;
}

export interface SmartIntentResult {
  targetPath: string;
  sectionLabel: string;
  explanation: string;
  confidence: 'alta' | 'media';
  highlightId?: string;
}
