import {
  CorridorNode,
  CorridorPOI,
  NavigationStep,
  RoadIncident,
} from '../types';

export const CORRIDOR_NODES: CorridorNode[] = [
  {
    id: 'puebla',
    nombre: 'Puebla (CAPU / Centro)',
    km: 0,
    lat: 19.0772,
    lng: -98.2043,
    tiempoMinDesdePuebla: 0,
    tipo: 'ciudad',
    descripcion: 'Inicio del corredor con módulos estatales, hospitales y terminal regional.',
  },
  {
    id: 'amozoc',
    nombre: 'Amozoc de Mota',
    km: 19,
    lat: 19.0467,
    lng: -98.0439,
    tiempoMinDesdePuebla: 24,
    tipo: 'cabecera',
    descripcion: 'Tramo suburbano con módulos de atención municipal y enlace carretero.',
  },
  {
    id: 'acatzingo',
    nombre: 'Acatzingo',
    km: 49,
    lat: 18.9781,
    lng: -97.7819,
    tiempoMinDesdePuebla: 52,
    tipo: 'cabecera',
    descripcion: 'Zona de paradores seguros, centro de salud y servicios comunitarios.',
  },
  {
    id: 'esperanza',
    nombre: 'Esperanza',
    km: 98,
    lat: 18.8594,
    lng: -97.3728,
    tiempoMinDesdePuebla: 92,
    tipo: 'cabecera',
    descripcion: 'Último parador previo al descenso hacia Veracruz y base de auxilio CAPUFE.',
  },
  {
    id: 'maltrata',
    nombre: 'Cumbres de Maltrata',
    km: 112,
    lat: 18.8286,
    lng: -97.2783,
    tiempoMinDesdePuebla: 110,
    tipo: 'riesgo',
    descripcion: 'Tramo de montaña con curvas pronunciadas y neblina frecuente.',
  },
  {
    id: 'orizaba',
    nombre: 'Orizaba, Veracruz',
    km: 145,
    lat: 18.8505,
    lng: -97.1036,
    tiempoMinDesdePuebla: 138,
    tipo: 'ciudad',
    descripcion: 'Destino del corredor con servicios de salud, Registro Civil y albergues.',
  },
];

// Polilínea detallada Autopista 150D Puebla -> Orizaba
export const CORRIDOR_POLYLINE: [number, number][] = [
  [19.0772, -98.2043], // Puebla
  [19.0695, -98.1325],
  [19.0467, -98.0439], // Amozoc
  [19.0185, -97.9212],
  [18.9781, -97.7819], // Acatzingo
  [18.9404, -97.6251],
  [18.9022, -97.4981],
  [18.8594, -97.3728], // Esperanza
  [18.8398, -97.3195],
  [18.8286, -97.2783], // Cumbres de Maltrata
  [18.8221, -97.2114],
  [18.8364, -97.1525],
  [18.8505, -97.1036], // Orizaba
];

export const CORRIDOR_GEOJSON = {
  type: 'FeatureCollection' as const,
  features: [
    {
      type: 'Feature' as const,
      properties: {
        nombre: 'Corredor Carretero Puebla–Orizaba (150D)',
        distanciaTotalKm: 145,
      },
      geometry: {
        type: 'LineString' as const,
        coordinates: CORRIDOR_POLYLINE.map(([lat, lng]) => [lng, lat]),
      },
    },
  ],
};

export const CORRIDOR_POIS: CorridorPOI[] = [
  {
    id: 'poi-1',
    nombre: 'Módulo Bienestar y CAPU Puebla',
    tipo: 'tramite',
    lat: 19.0745,
    lng: -98.199,
    municipio: 'Puebla',
    detalle: 'Orientación de trámites, transporte seguro y enlace con albergues.',
  },
  {
    id: 'poi-2',
    nombre: 'Centro de Salud Amozoc',
    tipo: 'salud',
    lat: 19.0472,
    lng: -98.0412,
    municipio: 'Amozoc',
    detalle: 'Atención médica primaria gratuita IMSS-Bienestar.',
  },
  {
    id: 'poi-3',
    nombre: 'Parador Seguro Acatzingo',
    tipo: 'parador',
    lat: 18.9765,
    lng: -97.7795,
    municipio: 'Acatzingo',
    detalle: 'Zona iluminada, agua potable, sanitarios y carga eléctrica.',
  },
  {
    id: 'poi-4',
    nombre: 'Base CAPUFE y Refugio Esperanza',
    tipo: 'resguardo',
    lat: 18.8602,
    lng: -97.3712,
    municipio: 'Esperanza',
    detalle: 'Punto de resguardo ante neblina extrema o cierres en Cumbres de Maltrata.',
  },
  {
    id: 'poi-5',
    nombre: 'Hospital Regional Río Blanco / Orizaba',
    tipo: 'salud',
    lat: 18.8438,
    lng: -97.1422,
    municipio: 'Orizaba',
    detalle: 'Urgencias médicas 24 horas y orientación social.',
  },
];

export const INITIAL_ROAD_INCIDENTS: RoadIncident[] = [
  {
    id: 'inc-maltrata-neblina',
    categoria: 'neblina',
    tipoIncidencia: 'Neblina densa en descenso',
    tramo: 'Cumbres de Maltrata (km 112)',
    nivelRiesgo: 'alto',
    accionPreventiva:
      'Reduzca velocidad a 40 km/h, encienda luces bajas y manténgase en su carril derecho.',
    lat: 18.8286,
    lng: -97.2783,
    reportadoHace: 'Vigente hoy',
    createdAt: new Date(Date.now() - 18 * 60 * 1000).toISOString(),
    estado: 'activo',
  },
  {
    id: 'inc-amozoc-obra',
    categoria: 'obra',
    tipoIncidencia: 'Obra vial / reducción de carril',
    tramo: 'Tramo Amozoc–Acatzingo (km 34)',
    nivelRiesgo: 'medio',
    accionPreventiva:
      'Circule con precaución por carril izquierdo; tránsito lento estimado de 8 minutos.',
    lat: 19.0185,
    lng: -97.9212,
    reportadoHace: 'Vigente hoy',
    createdAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
    estado: 'activo',
  },
];

export const NAVIGATION_STEPS_PUEBLA_ORIZABA: NavigationStep[] = [
  {
    id: 'step-1',
    tramo: 'Salida Puebla → Amozoc',
    indicacion: 'Continúe recto por Autopista 150D rumbo a Orizaba durante 19 kilómetros.',
    distanciaKm: 19,
    tiempoRestanteMin: 118,
  },
  {
    id: 'step-2',
    tramo: 'Amozoc → Acatzingo',
    indicacion: 'En 3 km manténgase a la izquierda para evitar reducción por obra vial.',
    distanciaKm: 30,
    tiempoRestanteMin: 86,
    alerta: 'Obra vial km 34: tránsito lento, reduzca velocidad.',
  },
  {
    id: 'step-3',
    tramo: 'Acatzingo → Esperanza',
    indicacion: 'Siga derecho 49 km; el próximo parador seguro y caseta está en Esperanza.',
    distanciaKm: 49,
    tiempoRestanteMin: 46,
  },
  {
    id: 'step-4',
    tramo: 'Esperanza → Cumbres de Maltrata',
    indicacion: 'Próxima: En 5 km Manténgase a la Derecha antes del descenso de Cumbres de Maltrata.',
    distanciaKm: 14,
    tiempoRestanteMin: 18,
    alerta: 'Alerta en Ruta: Cumbres de Maltrata con neblina densa y visibilidad menor a 30 m.',
  },
  {
    id: 'step-5',
    tramo: 'Cumbres de Maltrata → Orizaba',
    indicacion: 'Finalice el descenso con freno de motor y tome la salida hacia Orizaba Centro.',
    distanciaKm: 33,
    tiempoRestanteMin: 5,
  },
];
