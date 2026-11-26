import { EmergencyChannel, SafetyProtocol } from '../types';

export const EMERGENCY_CHANNELS: EmergencyChannel[] = [
  {
    id: 'em-911',
    nombre: 'Emergencias Nacionales 911',
    numero: '911',
    telHref: 'tel:911',
    cobertura: 'Todo Puebla y Veracruz (24 h)',
    descripcion: 'Policía, ambulancia, bomberos y Protección Civil ante riesgo inmediato.',
    prioritario: true,
  },
  {
    id: 'em-capufe',
    nombre: 'CAPUFE Autopista (Auxilio Vial)',
    numero: '074',
    telHref: 'tel:074',
    cobertura: 'Autopista 150D Puebla–Orizaba',
    descripcion:
      'Grúa gratuita en tramo de cuota, ambulancia en carretera y reporte de neblina o cierres.',
    prioritario: true,
  },
  {
    id: 'em-angeles-verdes',
    nombre: 'Ángeles Verdes (Asistencia en Ruta)',
    numero: '078',
    telHref: 'tel:078',
    cobertura: 'Carreteras federales y estatales',
    descripcion: 'Auxilio mecánico gratuito, orientación vial y apoyo a viajeros varados.',
  },
  {
    id: 'em-cruz-roja',
    nombre: 'Cruz Roja Mexicana',
    numero: '065',
    telHref: 'tel:065',
    cobertura: 'Puebla, Tehuacán, Orizaba',
    descripcion: 'Atención prehospitalaria de urgencia y traslado en ambulancia.',
  },
  {
    id: 'em-linea-vida',
    nombre: 'Línea de la Vida (Apoyo Emocional)',
    numero: '800 911 2000',
    telHref: 'tel:8009112000',
    cobertura: 'Nacional gratuita 24 h',
    descripcion: 'Acompañamiento psicológico y contención en momentos de crisis o angustia.',
  },
];

export const SAFETY_PROTOCOLS: SafetyProtocol[] = [
  {
    id: 'prot-neblina',
    titulo: 'Protocolo ante Neblina Densa en Cumbres de Maltrata',
    tipo: 'resguardo',
    nivel: 'critico',
    resumenVoz:
      'Si encuentras neblina espesa en Cumbres de Maltrata: enciende intermitentes y luces bajas, nunca uses luces altas porque rebotan, reduce a 40 kilómetros por hora y si no ves el pavimento detente en el parador seguro de Esperanza o una rampa de emergencia.',
    pasos: [
      'Enciende luces bajas, faros de niebla e intermitentes; evita las luces altas porque disminuyen tu visibilidad.',
      'Mantén al menos 50 metros de distancia respecto al vehículo de adelante y guíate por la línea blanca derecha.',
      'Si la visibilidad cae por debajo de 20 metros, NO te detengas sobre el acotamiento de bajada: busca el Parador Seguro de Esperanza o la siguiente bahía señalizada.',
      'Marca al 074 (CAPUFE) para confirmar si el descenso está abierto o hay desvío activo.',
    ],
    ubicacionesSeguras: [
      'Parador Seguro y Caseta Esperanza (km 98)',
      'Estación CAPUFE La Estancia (km 105)',
      'Paradero Seguro Maltrata Centro (km 118)',
    ],
  },
  {
    id: 'prot-falla-mecanica',
    titulo: 'Protocolo por Falla Mecánica o Vehículo Varado',
    tipo: 'resguardo',
    nivel: 'preventivo',
    resumenVoz:
      'Si tu vehículo falla en carretera: oríllate al acotamiento derecho lo más lejos posible del carril, enciende intermitentes, coloca reflejantes a 50 metros y espera detrás de la barra de contención. Llama gratis al 074 o al 078.',
    pasos: [
      'Oríllate con suavidad al acotamiento derecho y enciende luces intermitentes de inmediato.',
      'Baja del vehículo por el lado contrario al tráfico y espera detrás de la valla metálica de seguridad.',
      'Coloca triángulos reflejantes a 45 o 50 metros atrás si es seguro hacerlo.',
      'Llama al 074 (CAPUFE) en autopista de cuota o al 078 (Ángeles Verdes) indicando el número de kilómetro pintado en los postes blancos.',
    ],
    ubicacionesSeguras: [
      'Parador Seguro Acatzingo (km 49)',
      'Parador Seguro Palmar de Bravo / Esperanza (km 98)',
    ],
  },
  {
    id: 'prot-salud-frio',
    titulo: 'Orientación de Salud: Frío Extremo, Mareo o Deshidratación',
    tipo: 'salud',
    nivel: 'preventivo',
    resumenVoz:
      'En la zona alta de Esperanza y Maltrata el cambio de altura y frío puede causar mareo o baja presión. Abrígate por capas, toma agua tibia o suero oral, respira lento y acude a cualquier centro IMSS Bienestar o llama al 911 si hay dolor en el pecho o dificultad para respirar.',
    pasos: [
      'Ante frío intenso en altura (Esperanza/Maltrata): protege pecho, cabeza y manos; evita permanecer a la intemperie con ropa húmeda.',
      'Si sientes mareo por cambio de altitud: siéntate, toma agua poco a poco e inhala lento por la nariz.',
      'Señales de alarma (llama al 911 o acude a Urgencias): dolor opresivo en el pecho, falta de aire, desmayo o fiebre mayor a 38.5 grados.',
      'Recuerda: cualquier clínica u hospital IMSS-Bienestar debe atender urgencias médicas de forma gratuita sin pedir seguro previo.',
    ],
    ubicacionesSeguras: [
      'CESSA Amozoc (Urgencias 24 h)',
      'Centro de Salud Acatzingo',
      'Hospital Regional IMSS-Bienestar Río Blanco / Orizaba',
    ],
  },
  {
    id: 'prot-resguardo-nocturno',
    titulo: 'Resguardo Nocturno y Viaje Seguro para Personas Vulnerables',
    tipo: 'resguardo',
    nivel: 'preventivo',
    resumenVoz:
      'Si viajas de noche o te sientes en riesgo, permanece en espacios iluminados como casetas de cobro, centrales de autobuses o presidencias municipales. Comparte tu ubicación o punto kilométrico con un familiar y solicita apoyo al 911.',
    pasos: [
      'Evita esperar transporte en tramos oscuros o solitarios de la carretera federal.',
      'Resguárdate en zonas iluminadas con presencia institucional: casetas CAPUFE (Amozoc, Esperanza), terminales o paradores con vigilancia.',
      'Ten a la mano tu identificación y anota en papel dos teléfonos de contacto familiar por si tu batería se agota.',
      'Si necesitas traslado seguro o acompañamiento ante emergencia, marca 911 y pide enlace con Protección Civil municipal.',
    ],
    ubicacionesSeguras: [
      'Terminal CAPU Puebla (24 h)',
      'Caseta Amozoc CAPUFE (24 h)',
      'Caseta y Parador Esperanza (24 h)',
      'Terminal ADO Orizaba (24 h)',
    ],
  },
];
