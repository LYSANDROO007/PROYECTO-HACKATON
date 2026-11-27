import { EmergencyManual, SafePlace } from '../types';

export const EMERGENCY_MANUALS: EmergencyManual[] = [
  {
    id: 'llanta-ponchada',
    titulo: 'Cómo actuar ante una llanta ponchada',
    categoria: 'llantas',
    urgencia: 'alta',
    tiempoLectura: '2 min · Offline',
    resumenCorto:
      'Controla el volante sin frenar de golpe, oríllate en zona plana, señaliza el vehículo y cambia la llanta o pide auxilio vial.',
    resumenVoz:
      'Si se te poncha una llanta: sujeta firme el volante y no frenes de golpe. Baja velocidad poco a poco, enciende intermitentes y oríllate en piso plano lejos del carril. Pon el freno de mano, coloca triángulos a 50 metros y afloja los birlos antes de levantar el auto con el gato. Si es zona de curvas o no tienes refacción, marca gratis al 074 de CAPUFE o al 078.',
    queNoHacer:
      'Nunca frenes bruscamente ni intentes cambiar la llanta del lado que da hacia el paso rápido de los vehículos.',
    pasos: [
      'Sujeta el volante con ambas manos, suelta el acelerador suavemente y enciende las luces intermitentes.',
      'Oríllate hacia el acotamiento derecho en un tramo recto, plano y visible (evita curvas o bajadas de Cumbres de Maltrata).',
      'Activa el freno de mano, coloca la palanca en P (automático) o 1ra velocidad (estándar), y pon piedras o topes detrás de las llantas contrarias.',
      'Baja con chaleco o prenda visible y coloca los triángulos reflejantes a 45–50 metros detrás del auto.',
      'Con la llanta aún tocando el suelo, afloja media vuelta los birlos con la llave de cruz en sentido contrario al reloj.',
      'Coloca el gato hidráulico en el punto metálico reforzado del chasis (nunca sobre plástico), eleva hasta que la llanta se despegue del piso y retira los birlos.',
      'Coloca la llanta de refacción, aprieta los birlos con la mano, baja el vehículo y da el apriete final en forma de estrella o cruz.',
    ],
    cuandoPedirAyuda:
      'Si estás en tramo estrecho sin acotamiento, de noche, con neblina o algún birlo está barrido, resguárdate detrás de la valla metálica y marca 074 (CAPUFE) o 078 (Ángeles Verdes).',
  },
  {
    id: 'motor-descompuesto',
    titulo: 'Qué hacer ante un motor descompuesto o falla mecánica',
    categoria: 'mecanica',
    urgencia: 'alta',
    tiempoLectura: '2 min · Offline',
    resumenCorto:
      'Protocolo seguro si el vehículo pierde fuerza, emite humo o marca sobrecalentamiento en carretera.',
    resumenVoz:
      'Si tu motor falla, pierde fuerza o saca vapor: enciende intermitentes, aprovecha el impulso para orillarte al acotamiento derecho y apaga el motor de inmediato. Nunca abras el tapón del radiador mientras esté caliente porque puede quemarte con vapor a presión. Baja por la puerta derecha, espera detrás de la barra de seguridad y llama al 074 o al 078.',
    queNoHacer:
      'JAMÁS abras el tapón del radiador o depósito de anticongelante si el motor está caliente o saliendo vapor; espera al menos 30 a 45 minutos.',
    pasos: [
      'Mantén la calma y enciende las luces intermitentes de inmediato para alertar a quienes vienen detrás.',
      'Aprovecha la inercia del vehículo para moverte al acotamiento derecho o a la bahía de auxilio más cercana.',
      'Apaga el motor y retira la llave si notas humo, olor a quemado, testigo rojo de aceite o aguja de temperatura en zona roja.',
      'Evita abrir el cofre si observas fuego o humo denso; si solo es vapor de agua, ábrelo con cuidado sin tocar mangueras ni destapar el radiador.',
      'Todos los ocupantes deben descender por el lado derecho (opuesto al tránsito) y esperar detrás de la barra metálica o lejos de la vía.',
      'Coloca reflejantes a 50 metros y anota el kilómetro indicado en los postes blancos de la autopista para pedir grúa gratuita al 074 o asistencia mecánica al 078.',
    ],
    cuandoPedirAyuda:
      'Solicita apoyo inmediato al 074 (autopista de cuota), 078 (Ángeles Verdes) o 911 si el auto quedó obstruyendo un carril o hay personas vulnerables a bordo.',
  },
  {
    id: 'falla-frenos-descenso',
    titulo: 'Falla o calentamiento de frenos en bajada (Maltrata)',
    categoria: 'frenos',
    urgencia: 'alta',
    tiempoLectura: '1 min · Offline',
    resumenCorto:
      'Cómo reducir velocidad con freno de motor y usar rampas de emergencia en descensos prolongados.',
    resumenVoz:
      'Si los frenos se sienten esponjosos bajando Cumbres de Maltrata: no apagues el motor ni pongas neutral. Reduce gradualmente a segunda o primera velocidad para usar el freno de motor, enciende intermitentes y dirígete a la rampa de emergencia de arena señalizada con franjas rojas y blancas.',
    queNoHacer:
      'Nunca apagues el encendido mientras el vehículo rueda ni pongas la transmisión en Neutral (N), ya que perderías dirección asistida y freno de motor.',
    pasos: [
      'Enciende luces intermitentes y toca el claxon o destella luces altas si necesitas abrir paso.',
      'Bombea el pedal de freno repetidamente (en autos sin ABS) o mantenlo firme si tiene ABS mientras bajas velocidades manualmente (3ra → 2da → 1ra).',
      'Usa las rampas de emergencia de frenado (franjas rojas y blancas) en Cumbres de Maltrata; su uso por seguridad salva vidas.',
      'Si logras detenerte sin entrar a rampa, permanece detenido 30 minutos para que las balatas se enfríen y revisa fugas con CAPUFE (074).',
    ],
    cuandoPedirAyuda:
      'Después de usar una rampa de emergencia llama al 074 para retiro seguro y revisión mecánica.',
  },
  {
    id: 'bateria-descargada',
    titulo: 'Batería descargada o falla eléctrica en ruta',
    categoria: 'electrico',
    urgencia: 'media',
    tiempoLectura: '1 min · Offline',
    resumenCorto:
      'Pasos seguros para pasar corriente sin dañar la computadora del auto o esperar asistencia en estación.',
    resumenVoz:
      'Si el auto no da marcha y las luces están débiles: verifica que esté bien estacionado en lugar iluminado. Al pasar corriente conecta primero el cable rojo al polo positivo muerto, luego al positivo donador, y el cable negro del negativo donador a una parte metálica limpia del chasis del auto descargado.',
    queNoHacer:
      'No permitas que las pinzas roja y negra se toquen entre sí ni conectes el cable negro directo al polo negativo de una batería dañada.',
    pasos: [
      'Apaga radio, luces, aire acondicionado y cargadores antes de intentar pasar corriente.',
      'Coloca los cables en orden estricto: 1) Rojo al (+) descargado, 2) Rojo al (+) vehículo apoyo, 3) Negro al (-) apoyo, 4) Negro a metal sólido sin pintura del motor descargado.',
      'Enciende primero el vehículo de apoyo 3 minutos, luego da marcha al vehículo descargado.',
      'Retira los cables en orden inverso y circula al menos 20 minutos o acude a una estación de servicio.',
    ],
    cuandoPedirAyuda:
      'Si estás solo en carretera o no tienes cables, pide apoyo mecánico gratuito a Ángeles Verdes (078) o acércate a la estación de servicio más próxima.',
  },
];

export const SAFE_PLACES_SEED: SafePlace[] = [
  {
    id: 'sp-gas-puebla-estadio',
    nombre: 'Estación de Servicio CAPU / Autopista Puebla',
    tipo: 'estacion_servicio',
    tramo: 'Salida Puebla (km 2)',
    km: 2,
    direccion: 'Lateral Autopista México–Puebla km 125, Zona Estadios, Puebla, Pue.',
    horario: '24 horas',
    servicios: ['Gasolina/Diésel', 'Aire y agua', 'Tienda iluminada', 'Sanitarios', 'Auxilio vial'],
    lat: 19.0762,
    lng: -98.1765,
    nodeId: 'puebla',
  },
  {
    id: 'sp-gas-amozoc',
    nombre: 'Gasolinera y Parador Seguro Amozoc',
    tipo: 'gasolinera',
    tramo: 'Amozoc (km 19)',
    km: 19,
    direccion: 'Autopista Puebla–Orizaba km 142, Entronque Amozoc, Pue.',
    horario: '24 horas',
    servicios: ['Combustible', 'Aire para llantas', 'Vigilancia', 'Baños'],
    lat: 19.0467,
    lng: -98.0439,
    nodeId: 'amozoc',
  },
  {
    id: 'sp-rest-acatzingo',
    nombre: 'Parador y Restaurante Carretero El Trébol Acatzingo',
    tipo: 'restaurante',
    tramo: 'Acatzingo (km 49)',
    km: 49,
    direccion: 'Entronque Autopista 150D – Acatzingo km 172, Acatzingo, Pue.',
    horario: '6:00 a 23:00 h',
    servicios: ['Comida caliente económica', 'Agua potable', 'Estacionamiento amplio', 'Carga celular'],
    lat: 18.9781,
    lng: -97.7819,
    nodeId: 'acatzingo',
  },
  {
    id: 'sp-est-esperanza',
    nombre: 'Estación de Servicio y Refugio CAPUFE Esperanza',
    tipo: 'estacion_servicio',
    tramo: 'Esperanza (km 98)',
    km: 98,
    direccion: 'Lateral Autopista 150D km 220, Caseta Esperanza, Pue.',
    horario: '24 horas',
    servicios: ['Base CAPUFE', 'Resguardo por neblina', 'Combustible', 'Café caliente', 'Sanitarios'],
    lat: 18.8594,
    lng: -97.3728,
    nodeId: 'esperanza',
  },
  {
    id: 'sp-rest-maltrata',
    nombre: 'Restaurante y Mirador Seguro La Estancia (Maltrata)',
    tipo: 'restaurante',
    tramo: 'Cumbres de Maltrata (km 110)',
    km: 110,
    direccion: 'Parador La Estancia, Autopista Esperanza–Orizaba km 232, Ver.',
    horario: '7:00 a 22:00 h',
    servicios: ['Alimentos calientes', 'Área de espera ante neblina', 'Baños', 'Señal móvil'],
    lat: 18.8315,
    lng: -97.2895,
    nodeId: 'maltrata',
  },
  {
    id: 'sp-gas-orizaba',
    nombre: 'Gasolinera y Estación Poniente 7 Orizaba',
    tipo: 'gasolinera',
    tramo: 'Entrada Orizaba (km 144)',
    km: 144,
    direccion: 'Poniente 7 #1420, Entrada Autopista, Orizaba, Ver.',
    horario: '24 horas',
    servicios: ['Combustible', 'Vulcanizadora cercana', 'Tienda 24h', 'Cajero automático'],
    lat: 18.8482,
    lng: -97.1214,
    nodeId: 'orizaba',
  },
];
