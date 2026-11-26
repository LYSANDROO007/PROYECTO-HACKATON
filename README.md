# RutaContigo — Corredor Puebla–Orizaba (PWA Offline-First y Accesible por Voz)

**Equipo:** CURP (Campus Puebla) — Alejandro Martínez Quechol, Carlo Lysandro Domínguez Hernández.  
**Reto 1:** *Puentes de oportunidad — Reducción de la brecha de acceso* (**ODS 10: Reducción de las desigualdades**).

## Propósito

**RutaContigo** acerca trámites simplificados, jornadas comunitarias, canales de auxilio inmediatos, protocolos de resguardo en carretera y navegación segura para el corredor **Puebla–Amozoc–Acatzingo–Esperanza–Cumbres de Maltrata–Orizaba**, funcionando sin depender de conexión permanente a internet.

## Stack Tecnológico

- **React 18 + TypeScript (`strict: true`) + Vite**
- **Tailwind CSS** (tema claro fiel a bocetos + **Modo Oscuro de Alto Contraste** WCAG AA/AAA)
- **PWA Offline-First (`vite-plugin-pwa` / Workbox)**
- **IndexedDB (`idb`) + `localStorage` (`rutacontigo_v1_`)** con **Cola de Sincronización Diferida**
- **Leaflet (`react-leaflet`) + OpenStreetMap + GeoJSON local** con *fallback* automático a esquema vectorial SVG offline
- **HTML5 Geolocation API** con modo simulado en el corredor Puebla–Orizaba
- **Web Speech API (`es-MX`)** para lectura en voz alta (TTS) y dictado por voz (STT) con alternativa por texto
- **Google Gemini (`gemini-2.5-flash`)** vía clave local configurada en Ajustes (BYOK), sin exponer secretos en Git

## Desarrollo local

```bash
npm install
npm run dev
```

## Validación y compilación

```bash
npm run typecheck
npm run build
```

## Despliegue en GitHub Pages

El proyecto usa `base: './'` en `vite.config.ts`, `HashRouter` en `src/App.tsx` y publicación automática mediante [deploy.yml](file:///.github/workflows/deploy.yml) en cada `push` a `main`.
