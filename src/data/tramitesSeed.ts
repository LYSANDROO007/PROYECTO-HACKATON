import { Tramite } from '../types';

export const TRAMITES_SEED: Tramite[] = [
  {
    id: 'crenaped-discapacidad',
    titulo: 'Credencial Nacional para Personas con Discapacidad',
    categoria: 'Inclusión',
    resumenCiudadano:
      'Documento oficial gratuito que acredita una discapacidad permanente para acceder a descuentos en transporte, atención médica prioritaria y programas sociales en todo México.',
    resumenVoz:
      'La Credencial para Personas con Discapacidad es gratuita y te da descuentos en transporte y atención prioritaria. Necesitas certificado médico, acta de nacimiento, CURP, identificación oficial y comprobante de domicilio en el DIF de Puebla o de tu municipio.',
    pasos: [
      'Acude primero a tu Centro de Salud o IMSS-Bienestar para obtener tu Certificado Médico de Discapacidad.',
      'Reúne tus documentos básicos en original y copia legible.',
      'Presenta los papeles en el módulo del DIF Estatal Puebla o DIF Municipal más cercano en el corredor.',
      'Tómate la fotografía gratuita en el módulo; en muchos casos la credencial se entrega el mismo día.',
    ],
    requisitos: [
      'Certificado Médico oficial que indique el tipo de discapacidad (emitido por institución pública).',
      'Acta de nacimiento actualizada.',
      'CURP impresa recientemente.',
      'Identificación oficial vigente con fotografía (INE, pasaporte o constancia de identidad).',
      'Comprobante de domicilio no mayor a 3 meses (agua, luz o teléfono).',
    ],
    costo: 'Totalmente gratuito.',
    dondeRealizarlo: [
      {
        nombre: 'DIF Estatal Puebla — Dirección de Atención a la Discapacidad',
        municipio: 'Puebla',
        direccion: 'Calle 5 de Mayo 1606, Centro Histórico, Puebla, Pue.',
        horario: 'Lunes a viernes de 9:00 a 15:00 h',
        referencia: 'A 4 cuadras del Zócalo de Puebla.',
      },
      {
        nombre: 'Sistema DIF Municipal Acatzingo',
        municipio: 'Acatzingo',
        direccion: 'Portal Hidalgo s/n, Centro, Acatzingo, Pue.',
        horario: 'Lunes a viernes de 9:00 a 14:30 h',
        referencia: 'Frente al parque principal.',
      },
      {
        nombre: 'DIF Municipal Orizaba — Módulo CRENAPED',
        municipio: 'Orizaba',
        direccion: 'Oriente 6 #104, Centro, Orizaba, Ver.',
        horario: 'Lunes a viernes de 8:30 a 15:00 h',
        referencia: 'Junto al Palacio Municipal.',
      },
    ],
  },
  {
    id: 'acta-nacimiento',
    titulo: 'Acta de Nacimiento Certificada',
    categoria: 'Identidad',
    resumenCiudadano:
      'Copia certificada indispensable para inscribirte a escuelas, tramitar apoyos sociales, servicios médicos y comprobar tu identidad en cualquier oficina del país.',
    resumenVoz:
      'Puedes sacar tu Acta de Nacimiento certificada en los Kioscos de Servicios o en el Registro Civil de Puebla, Acatzingo u Orizaba. Solo lleva tu CURP o tu nombre completo con fecha y lugar de nacimiento.',
    pasos: [
      'Ten a la mano tu CURP o tus datos completos (nombre, fecha de nacimiento y estado donde te registraron).',
      'Acude al kiosco electrónico de servicios o ventanilla del Registro Civil más cercano.',
      'Verifica en pantalla que tu nombre y apellidos estén escritos correctamente antes de pagar.',
      'Realiza el pago de derechos en ventanilla o caja autorizada y recibe tu acta impresa al instante.',
    ],
    requisitos: [
      'CURP (si no la tienes, puedes buscarla por nombre completo y fecha de nacimiento).',
      'Identificación oficial de quien solicita el trámite (en ventanilla presencial).',
      'Pago de derechos estatales correspondiente (alrededor de 150 pesos en Puebla, exento en jornadas comunitarias).',
    ],
    costo: 'Aprox. $150 MXN (gratuito en campañas móviles del Registro Civil).',
    dondeRealizarlo: [
      {
        nombre: 'Dirección General del Registro Civil de Puebla',
        municipio: 'Puebla',
        direccion: '11 Oriente #2003, Col. Azcárate, Puebla, Pue.',
        horario: 'Lunes a viernes de 9:00 a 15:00 h',
        referencia: 'Cerca del Parque Ecológico.',
      },
      {
        nombre: 'Juzgado del Registro Civil de Amozoc',
        municipio: 'Amozoc',
        direccion: 'Av. Nacional Oriente s/n, Presidencia Municipal, Amozoc, Pue.',
        horario: 'Lunes a viernes de 9:00 a 15:00 h',
        referencia: 'Interior del Palacio Municipal.',
      },
      {
        nombre: 'Oficialía del Registro Civil Orizaba',
        municipio: 'Orizaba',
        direccion: 'Colón Poniente #320, Centro, Orizaba, Ver.',
        horario: 'Lunes a viernes de 8:30 a 15:00 h',
        referencia: 'A dos cuadras del Parque Castillo.',
      },
    ],
  },
  {
    id: 'pension-adultos-mayores',
    titulo: 'Pensión para el Bienestar de Personas Adultas Mayores',
    categoria: 'Bienestar',
    resumenCiudadano:
      'Apoyo económico bimestral universal para todas las personas mexicanas de 65 años o más, sin importar si cuentan o no con otra pensión laboral.',
    resumenVoz:
      'Si tienes 65 años o más puedes recibir la Pensión para el Bienestar cada dos meses. Lleva tu acta de nacimiento, identificación vigente, CURP, comprobante de domicilio y un teléfono de contacto al Módulo de Bienestar más cercano.',
    pasos: [
      'Confirma que ya cumpliste 65 años y revisa los días de registro según la primera letra de tu apellido.',
      'Junta tus documentos en copia legible; no necesitas pagar a ningún gestor.',
      'Acude al Módulo de Bienestar de tu municipio; si no puedes trasladarte, un familiar puede solicitar visita domiciliaria.',
      'Guarda tu talón verde de registro y espera el aviso para recoger tu tarjeta del Banco del Bienestar.',
    ],
    requisitos: [
      'Identificación oficial vigente (INE, pasaporte, credencial INAPAM o carta de identidad).',
      'Acta de nacimiento legible.',
      'CURP de impresión reciente.',
      'Comprobante de domicilio no mayor a 6 meses.',
      'Número de teléfono celular o fijo de contacto (y datos de una persona auxiliar si lo deseas).',
    ],
    costo: 'Trámite 100% gratuito y sin intermediarios.',
    dondeRealizarlo: [
      {
        nombre: 'Módulo Regional Bienestar Puebla',
        municipio: 'Puebla',
        direccion: 'Av. 41 Poniente #109, Col. Gabriel Pastor, Puebla, Pue.',
        horario: 'Lunes a sábado de 10:00 a 16:00 h',
        referencia: 'Cerca de Plaza Dorada.',
      },
      {
        nombre: 'Centro Integrador Bienestar Acatzingo',
        municipio: 'Acatzingo',
        direccion: 'Calle 2 Norte #112, Centro, Acatzingo, Pue.',
        horario: 'Lunes a viernes de 9:00 a 15:00 h',
        referencia: 'A un costado del mercado municipal.',
      },
      {
        nombre: 'Sucursal Banco y Módulo Bienestar Orizaba',
        municipio: 'Orizaba',
        direccion: 'Sur 11 #450, Col. Centro, Orizaba, Ver.',
        horario: 'Lunes a viernes de 9:00 a 16:00 h',
        referencia: 'Frente a la alameda Francisco Gabilondo Soler.',
      },
    ],
  },
  {
    id: 'atencion-imss-bienestar',
    titulo: 'Atención Médica Gratuita IMSS-Bienestar',
    categoria: 'Salud',
    resumenCiudadano:
      'Acceso gratuito a consultas médicas, estudios básicos, medicamentos y atención de urgencias para personas sin seguridad social (sin IMSS ni ISSSTE).',
    resumenVoz:
      'Si no tienes seguro médico, puedes recibir consultas, urgencias y medicamentos gratis en IMSS Bienestar. Solo acude a la clínica más cercana con tu CURP, identificación y comprobante de domicilio; en caso de urgencia te atienden de inmediato sin papeles.',
    pasos: [
      'Identifica la Unidad de Salud o Hospital IMSS-Bienestar más cercano a tu domicilio o paso carretero.',
      'Si es emergencia médica, pasa directo al área de Urgencias; no pueden negarte atención por falta de documentos.',
      'Para consulta programada, regístrate en el módulo de afiliación con tu CURP y comprobante de domicilio.',
      'Recibe tu cartilla nacional de salud y tus medicamentos gratuitos disponibles en farmacia.',
    ],
    requisitos: [
      'No contar con derechohabiencia en IMSS ordinario o ISSSTE (se verifica con tu CURP).',
      'CURP impresa o número conocido.',
      'Identificación oficial con fotografía (o acta de nacimiento para menores de edad).',
      'Comprobante de domicilio reciente y correo o teléfono de contacto.',
    ],
    costo: 'Totalmente gratuito (consultas, hospitalización y medicinas del cuadro básico).',
    dondeRealizarlo: [
      {
        nombre: 'Hospital General del Sur IMSS-Bienestar',
        municipio: 'Puebla',
        direccion: 'Antiguo Camino a Guadalupe Hidalgo #11350, Agua Santa, Puebla, Pue.',
        horario: 'Urgencias 24 horas / Afiliación de 8:00 a 15:00 h',
        referencia: 'Junto al Periférico Ecológico.',
      },
      {
        nombre: 'Centro de Salud con Servicios Ampliados (CESSA) Amozoc',
        municipio: 'Amozoc',
        direccion: 'Carretera Federal Puebla–Tehuacán km 18, Amozoc, Pue.',
        horario: 'Urgencias 24 horas',
        referencia: 'Sobre carretera principal antes de la desviación.',
      },
      {
        nombre: 'Hospital Regional IMSS-Bienestar Río Blanco',
        municipio: 'Orizaba / Río Blanco',
        direccion: 'Entronque Autopista México–Orizaba km 264, Río Blanco, Ver.',
        horario: 'Urgencias 24 horas',
        referencia: 'A 10 minutos del centro de Orizaba.',
      },
    ],
  },
  {
    id: 'beca-benito-juarez',
    titulo: 'Beca Benito Juárez / Apoyo Educativo',
    categoria: 'Educación',
    resumenCiudadano:
      'Beca económica para estudiantes de familias de escasos recursos inscritos en escuelas públicas de educación básica, preparatoria o universidad.',
    resumenVoz:
      'La Beca Benito Juárez apoya a estudiantes de escuelas públicas. Primero verifica que tu escuela esté inscrita, ten tu CURP, comprobante de estudios y acta de nacimiento, y si eres menor de edad acude acompañado de tu madre, padre o tutor.',
    pasos: [
      'Pregunta en la dirección de tu escuela pública si ya te reportaron en la matrícula escolar del ciclo vigente.',
      'Reúne la documentación del estudiante y de la madre, padre o tutor si es menor de 18 años.',
      'Completa el registro en línea o en las mesas de atención escolar cuando se publique la convocatoria.',
      'Consulta la fecha asignada para recibir la tarjeta bancaria y conservar el apoyo durante el ciclo escolar.',
    ],
    requisitos: [
      'Estar inscrito en una escuela pública escolarizada de nivel básico, medio superior o superior.',
      'CURP y acta de nacimiento del estudiante.',
      'Comprobante de estudios o credencial escolar vigente.',
      'Identificación oficial y comprobante de domicilio de madre, padre o tutor (si es menor de edad).',
    ],
    costo: 'Trámite totalmente gratuito.',
    dondeRealizarlo: [
      {
        nombre: 'Oficina Estatal de Becas para el Bienestar Puebla',
        municipio: 'Puebla',
        direccion: 'Blvd. Héroes del 5 de Mayo #3124, Col. Ladrillera de Benítez, Puebla, Pue.',
        horario: 'Lunes a viernes de 9:00 a 16:00 h',
        referencia: 'Frente a Parque Juárez.',
      },
      {
        nombre: 'Mesa de Atención Regional Esperanza',
        municipio: 'Esperanza',
        direccion: 'Calle Hidalgo #14, Centro, Esperanza, Pue.',
        horario: 'Martes y jueves de 9:30 a 14:30 h',
        referencia: 'Auditorio municipal de Esperanza.',
      },
    ],
  },
  {
    id: 'tarjeta-inapam',
    titulo: 'Credencial INAPAM para Adultos Mayores',
    categoria: 'Inclusión',
    resumenCiudadano:
      'Credencial gratuita desde los 60 años que otorga descuentos en autobuses de la ruta Puebla–Orizaba, medicinas, alimentos y pago de agua o predial.',
    resumenVoz:
      'Si tienes 60 años o más, la credencial INAPAM es gratis y te da hasta 50 por ciento de descuento en autobuses y farmacias. Lleva identificación, acta de nacimiento, CURP, comprobante de domicilio y dos fotografías tamaño infantil.',
    pasos: [
      'Prepara tus documentos originales y copias junto con dos fotografías tamaño infantil a color o blanco y negro.',
      'Acude al módulo INAPAM o DIF de tu municipio; no requieres cita previa en la mayoría de sedes.',
      'Entrega los documentos y proporciona el teléfono de un familiar para emergencias.',
      'Recibe tu credencial plastificada el mismo día lista para usarse en transporte y comercios.',
    ],
    requisitos: [
      'Tener 60 años cumplidos.',
      'Identificación oficial vigente.',
      'Acta de nacimiento y CURP.',
      'Comprobante de domicilio reciente.',
      '2 fotografías recientes tamaño infantil (sin lentes ni gorra).',
    ],
    costo: 'Totalmente gratuito.',
    dondeRealizarlo: [
      {
        nombre: 'Módulo INAPAM Puebla Centro',
        municipio: 'Puebla',
        direccion: 'Calle 2 Oriente #2020, Barrio de Xanenetla, Puebla, Pue.',
        horario: 'Lunes a viernes de 8:30 a 14:00 h',
        referencia: 'A unos pasos del Centro Cívico.',
      },
      {
        nombre: 'DIF Municipal Orizaba — Ventanilla INAPAM',
        municipio: 'Orizaba',
        direccion: 'Oriente 6 #104, Centro, Orizaba, Ver.',
        horario: 'Lunes a viernes de 9:00 a 14:00 h',
        referencia: 'Edificio DIF Centro.',
      },
    ],
  },
];
