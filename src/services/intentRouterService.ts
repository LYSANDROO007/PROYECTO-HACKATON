import { SmartIntentResult } from '../types';

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export const intentRouterService = {
  resolveIntent(rawInput: string): SmartIntentResult {
    const q = normalize(rawInput.trim());

    if (!q) {
      return {
        targetPath: '/inicio',
        sectionLabel: 'Inicio — Trámites y Comunidad',
        explanation: 'Te llevo a la pantalla principal para explorar todas las herramientas.',
        confidence: 'media',
      };
    }

    // 1. Manuales de emergencia mecánica y lugares seguros cercanos
    if (
      q.includes('llanta') ||
      q.includes('ponch') ||
      q.includes('neumatico') ||
      q.includes('refaccion') ||
      q.includes('gato hidraulico')
    ) {
      return {
        targetPath: '/manuales?manual=llanta-ponchada',
        sectionLabel: 'Manuales de Emergencia · Llanta ponchada',
        explanation:
          'Abriendo la guía paso a paso para cambiar o asegurar una llanta ponchada.',
        confidence: 'alta',
        highlightId: 'llanta-ponchada',
      };
    }

    if (
      q.includes('motor') ||
      q.includes('carro') ||
      q.includes('coche') ||
      q.includes('calent') ||
      q.includes('humo') ||
      q.includes('descompus') ||
      q.includes('mecanica') ||
      q.includes('falla') ||
      q.includes('freno') ||
      q.includes('bateria') ||
      q.includes('manual')
    ) {
      const targetManual = q.includes('freno')
        ? 'falla-frenos-descenso'
        : q.includes('bateria')
          ? 'bateria-descargada'
          : 'motor-descompuesto';
      return {
        targetPath: `/manuales?manual=${targetManual}`,
        sectionLabel: 'Manuales de Emergencia',
        explanation:
          'Te redirijo al manual práctico de emergencia vehicular y asistencia inmediata.',
        confidence: 'alta',
        highlightId: targetManual,
      };
    }

    if (
      q.includes('gasolina') ||
      q.includes('gasolinera') ||
      q.includes('estacion') ||
      q.includes('restaurante') ||
      q.includes('comer') ||
      q.includes('comida') ||
      q.includes('parador') ||
      q.includes('bano') ||
      q.includes('descansar') ||
      q.includes('lugar seguro')
    ) {
      return {
        targetPath: '/manuales?tab=lugares',
        sectionLabel: 'Lugares Seguros Cercanos',
        explanation:
          'Mostrando gasolineras, estaciones de servicio y restaurantes cercanos para iniciar ruta.',
        confidence: 'alta',
      };
    }

    // 2. Emergencias médicas / 911 / Auxilio
    if (
      q.includes('911') ||
      q.includes('emergencia') ||
      q.includes('auxilio') ||
      q.includes('ambulancia') ||
      q.includes('accidente') ||
      q.includes('capufe') ||
      q.includes('angeles verdes') ||
      q.includes('peligro') ||
      q.includes('me siento mal') ||
      q.includes('urgencia')
    ) {
      return {
        targetPath: '/auxilio',
        sectionLabel: 'Canales de Auxilio y Resguardo',
        explanation:
          'Te llevo de inmediato a teléfonos de emergencia (911, 074, 078) y protocolos.',
        confidence: 'alta',
      };
    }

    // 3. Rutas Seguras / Mapa / Tráfico / Neblina
    if (
      q.includes('ruta') ||
      q.includes('mapa') ||
      q.includes('ir a ') ||
      q.includes('llegar') ||
      q.includes('camino') ||
      q.includes('carretera') ||
      q.includes('semaforo') ||
      q.includes('neblina') ||
      q.includes('trafico') ||
      q.includes('maltrata') ||
      q.includes('esperanza') ||
      q.includes('orizaba') ||
      q.includes('amozoc') ||
      q.includes('acatzingo') ||
      q.includes('puebla') ||
      q.includes('reportar')
    ) {
      let nodeParam = '';
      if (q.includes('orizaba')) nodeParam = '?destino=orizaba';
      else if (q.includes('maltrata')) nodeParam = '?destino=maltrata';
      else if (q.includes('esperanza')) nodeParam = '?destino=esperanza';
      else if (q.includes('acatzingo')) nodeParam = '?destino=acatzingo';
      else if (q.includes('amozoc')) nodeParam = '?destino=amozoc';
      else if (q.includes('puebla')) nodeParam = '?destino=puebla';

      return {
        targetPath: `/rutas${nodeParam}`,
        sectionLabel: 'Rutas Seguras y Semáforo Vial',
        explanation:
          'Abriendo el mapa interactivo con reportes comunitarios y semáforo de seguridad.',
        confidence: 'alta',
      };
    }

    // 4. Trámites y apoyos
    if (
      q.includes('tramite') ||
      q.includes('acta') ||
      q.includes('pension') ||
      q.includes('adulto mayor') ||
      q.includes('beca') ||
      q.includes('inapam') ||
      q.includes('discapacidad') ||
      q.includes('crenaped') ||
      q.includes('imss') ||
      q.includes('hospital') ||
      q.includes('medico') ||
      q.includes('clinica') ||
      q.includes('curp') ||
      q.includes('credencial') ||
      q.includes('apoyo')
    ) {
      return {
        targetPath: `/tramites?q=${encodeURIComponent(rawInput.trim())}`,
        sectionLabel: 'Trámites Simplificados',
        explanation:
          'Buscando en Trámites los requisitos sencillos y oficinas cercanas para ti.',
        confidence: 'alta',
      };
    }

    // 5. Eventos comunitarios
    if (
      q.includes('evento') ||
      q.includes('jornada') ||
      q.includes('feria') ||
      q.includes('taller') ||
      q.includes('vacunacion') ||
      q.includes('comunidad')
    ) {
      return {
        targetPath: '/eventos',
        sectionLabel: 'Eventos Comunitarios',
        explanation:
          'Te llevo a Eventos Comunitarios para revisar fechas, requisitos y cómo llegar.',
        confidence: 'alta',
      };
    }

    // 6. Ajustes / Offline / Accesibilidad
    if (
      q.includes('ajuste') ||
      q.includes('configura') ||
      q.includes('oscuro') ||
      q.includes('contraste') ||
      q.includes('letra') ||
      q.includes('offline') ||
      q.includes('sin conexion') ||
      q.includes('cache') ||
      q.includes('gemini') ||
      q.includes('clave') ||
      q.includes('voz')
    ) {
      return {
        targetPath: '/ajustes',
        sectionLabel: 'Ajustes, Accesibilidad y Caché',
        explanation:
          'Abriendo Ajustes para configurar accesibilidad, simulador offline y memoria caché.',
        confidence: 'alta',
      };
    }

    // Fallback inteligente hacia Trámites o Inicio
    return {
      targetPath: `/tramites?q=${encodeURIComponent(rawInput.trim())}`,
      sectionLabel: 'Trámites y Búsqueda Ciudadana',
      explanation:
        'Te llevo a Trámites donde también puedes simplificar cualquier duda con la IA.',
      confidence: 'media',
    };
  },
};
