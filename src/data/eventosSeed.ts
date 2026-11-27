import { CommunityEvent } from '../types';

export const EVENTOS_SEED: CommunityEvent[] = [
  {
    id: 'jornada-salud-acatzingo',
    titulo: 'Jornada de Salud Comunitaria y Registro IMSS-Bienestar',
    municipio: 'Acatzingo, Pue.',
    categoria: 'Salud y Prevención',
    que: 'Módulos gratuitos de toma de presión arterial, glucosa, vacunación estacional, exámenes de la vista y registro directo al programa IMSS-Bienestar.',
    cuando: 'Sábado 28 de noviembre, de 9:00 a 15:00 horas.',
    donde: 'Explanada del Parque Central de Acatzingo (frente a la Presidencia Municipal).',
    lat: 18.9786,
    lng: -97.7815,
    nodeId: 'acatzingo',
    paraQue:
      'Acercar revisiones médicas preventivas sin costo a personas adultas mayores, familias rurales y personas en tránsito que no tienen seguridad social.',
    queLlevar: [
      'Botella de agua reutilizable y gorra para el sol.',
      'Cartilla Nacional de Salud (si cuentas con ella).',
      'Lista de medicamentos actuales si padeces hipertensión o diabetes.',
    ],
    requisitos: [
      'Ningún requisito obligatorio para consulta básica.',
      'Para afiliación a IMSS-Bienestar: llevar CURP y comprobante de domicilio.',
    ],
    apoyos: [
      'Consultas médicas generales y de optometría sin costo.',
      'Entrega gratuita de lentes de lectura básicos hasta agotar existencias.',
      'Módulo bilingüe náhuatl–español de orientación médica.',
    ],
    comoParticipar:
      'Llega directamente a partir de las 8:45 h y solicita tu ficha gratuita en la mesa de bienvenida; habrá fila prioritaria para adultos mayores y personas con discapacidad.',
    resumenVoz:
      'Este sábado en el Parque Central de Acatzingo habrá Jornada de Salud gratuita de 9 de la mañana a 3 de la tarde. Habrá consulta médica, toma de presión, glucosa, lentes básicos y registro a IMSS Bienestar. Lleva tu CURP si deseas afiliarte.',
  },
  {
    id: 'feria-tramites-amozoc',
    titulo: 'Feria Móvil de Trámites, Actas y Credencial INAPAM',
    municipio: 'Amozoc, Pue.',
    categoria: 'Trámites e Identidad',
    que: 'Atención ciudadana móvil para imprimir actas de nacimiento, actualizar CURP, tramitar la credencial INAPAM y orientar sobre becas y pensiones.',
    cuando: 'Miércoles 2 de diciembre, de 9:30 a 14:30 horas.',
    donde: 'Zócalo Municipal de Amozoc de Mota (bajo los portales principales).',
    lat: 19.0462,
    lng: -98.0434,
    nodeId: 'amozoc',
    paraQue:
      'Evitar traslados costosos hasta la capital poblana a estudiantes, adultos mayores y familias de comunidades cercanas.',
    queLlevar: [
      'Folder o bolsa protectora para cuidar tus documentos impresos.',
      'Copias simples si ya las tienes (en el sitio habrá fotocopiado gratuito limitado).',
    ],
    requisitos: [
      'Para INAPAM: tener 60 años, INE, CURP, comprobante de domicilio y 2 fotos tamaño infantil.',
      'Para Acta o CURP: conocer tu nombre completo y fecha de nacimiento.',
    ],
    apoyos: [
      'Condonación de pago en corrección básica de CURP.',
      'Asesoría jurídica gratuita en lenguaje sencillo.',
      'Espacio con sillas y sombra para adultos mayores.',
    ],
    comoParticipar:
      'Preséntate en el módulo de registro en el Zócalo de Amozoc con tus documentos; el personal voluntario te ayudará a llenar cualquier formato.',
    resumenVoz:
      'El miércoles 2 de diciembre en el Zócalo de Amozoc habrá Feria Móvil de Trámites de 9 y media a 2 y media. Podrás sacar tu credencial INAPAM, corregir tu CURP y recibir asesoría gratuita.',
  },
  {
    id: 'punto-humanitario-esperanza',
    titulo: 'Punto Seguro de Hidratación, Abrigo y Auxilio al Viajero',
    municipio: 'Esperanza, Pue. (Km 98)',
    categoria: 'Apoyo en Tránsito',
    que: 'Estación comunitaria permanente con bebidas calientes, suero oral, carga gratuita de celular, cobijas térmicas y aviso en tiempo real de neblina en Cumbres de Maltrata.',
    cuando: 'Todos los días de 6:00 a 22:00 horas (guardia nocturna en días de neblina densa).',
    donde: 'Parador Comunitario Esperanza, acceso lateral Autopista 150D km 98.',
    lat: 18.8594,
    lng: -97.3728,
    nodeId: 'esperanza',
    paraQue:
      'Proteger la salud y seguridad de migrantes, transportistas, estudiantes y familias que esperan mejores condiciones climáticas antes de cruzar Cumbres de Maltrata.',
    queLlevar: [
      'Ropa abrigadora adicional (en Esperanza y Maltrata la temperatura baja rápido al atardecer).',
      'Cable USB si necesitas recargar tu teléfono móvil.',
    ],
    requisitos: [
      'Sin requisitos ni costo alguno; servicio solidario abierto a toda persona en tránsito.',
    ],
    apoyos: [
      'Café, té caliente, agua potable y paquetes de higiene personal.',
      'Información actualizada del estado de la autopista sin necesidad de datos móviles.',
      'Enlace directo con Ángeles Verdes, CAPUFE y Cruz Roja.',
    ],
    comoParticipar:
      'Acércate al toldo naranja y morado del Parador Comunitario Esperanza o llama al número de auxilio local desde tu teléfono.',
    resumenVoz:
      'En el kilómetro 98 en Esperanza funciona todos los días el Punto Seguro al Viajero. Ofrece agua, bebidas calientes, carga gratuita de celular, abrigo y resguardo si hay neblina en Cumbres de Maltrata.',
  },
  {
    id: 'taller-digital-orizaba',
    titulo: 'Taller Comunitario: Tu Celular sin Miedo y Trámites Digitales',
    municipio: 'Orizaba, Ver.',
    categoria: 'Inclusión Digital',
    que: 'Acompañamiento práctico paso a paso para adultos mayores y estudiantes de primera generación sobre cómo usar trámites en línea, activar avisos por voz y evitar fraudes.',
    cuando: 'Viernes 4 de diciembre, de 16:00 a 18:00 horas.',
    donde: 'Biblioteca Municipal José Bernardo Couto, Centro, Orizaba, Ver.',
    lat: 18.8505,
    lng: -97.1036,
    nodeId: 'orizaba',
    paraQue:
      'Reducir la brecha digital para que cada persona pueda consultar sus apoyos, usar mapas sin conexión y comunicarse con su familia con autonomía y seguridad.',
    queLlevar: [
      'Tu teléfono celular cargado (si tienes uno).',
      'Libreta y pluma para anotar tus recordatorios importantes.',
    ],
    requisitos: [
      'No se requiere conocimiento previo; puedes asistir acompañado de un familiar.',
    ],
    apoyos: [
      'Préstamo de tabletas durante el taller para quienes no tengan celular.',
      'Guía impresa en letra grande para llevar a casa.',
    ],
    comoParticipar:
      'Inscríbete el mismo día 15 minutos antes de iniciar en la entrada de la Biblioteca Municipal de Orizaba.',
    resumenVoz:
      'El viernes 4 de diciembre a las 4 de la tarde en la Biblioteca Municipal de Orizaba habrá un taller gratuito para aprender a usar tu celular sin miedo, consultar trámites y evitar fraudes.',
  },
];
