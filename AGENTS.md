# AGENTS.md — Reglas de Desarrollo y Arquitectura para RutaContigo (Web App / PWA)

Este archivo define el contexto, la arquitectura, el sistema de diseño, las reglas de programación y los criterios de aceptación que todo agente de IA y desarrollador debe seguir estrictamente al construir **RutaContigo** en este repositorio.

---

## 1. Contexto del Proyecto y Propósito

- **Nombre de la aplicación:** `RutaContigo`
- **Equipo:** CURP (Campus Puebla) — Alejandro Martínez Quechol, Carlo Lysandro Domínguez Hernández.
- **Reto y alineación:** Reto 1 *Puentes de oportunidad — Reducción de la brecha de acceso* (**ODS 10: Reducción de las desigualdades**).
- **Escenario piloto:** Corredor carretero y comunitario **Puebla–Orizaba** (con arquitectura escalable a otras regiones).
- **Público objetivo:** Adultos mayores, migrantes, estudiantes de primera generación, comunidades con baja conectividad o escasos recursos, y trabajadores/personas en tránsito continuo.
- **Misión del producto:** Acercar servicios, derechos, simplificación de trámites, orientación de salud, canales de auxilio, protocolos de resguardo, rutas seguras y eventos comunitarios mediante una aplicación web instalable (**PWA**), **accesible por voz** y con arquitectura **Offline-First**.

---

## 2. Stack Tecnológico Obligatorio (Web App desplegable en GitHub Pages)

La propuesta original contempla capacidades móviles (almacenamiento local tipo Hive, GPS, mapas, STT/TTS, monitor HTTP y Gemini). Para garantizar despliegue gratuito, rápido y 100% funcional en **GitHub Pages** (hosting estático), el agente debe implementar las equivalencias web estándar:

| Capacidad del proyecto | Tecnología Web / Estándar obligatorio | Regla de implementación |
| :--- | :--- | :--- |
| **Framework UI** | **React 18+ con TypeScript y Vite** | Tipado estricto (`strict: true`). Componentes funcionales y modulares. |
| **Estilos** | **Tailwind CSS** | Diseño *mobile-first* con soporte nativo para tema claro (bocetos) y modo oscuro de alto contraste (`dark:`). |
| **PWA y Modo Offline** | **`vite-plugin-pwa` (Workbox)** | Precaché de assets estáticos para abrir y operar la app sin internet. |
| **Base de datos local** | **IndexedDB (vía `idb` o `dexie`) + `localStorage`** | Equivalente web de Hive. Almacena guías precargadas, caché de rutas y la Cola de Sincronización Diferida. |
| **Mapas y Rutas** | **Leaflet (`react-leaflet`) + OpenStreetMap + GeoJSON local** | Renderiza mapas reales en línea y hace *fallback* automático a una polilínea/esquema SVG/Canvas precargado del corredor Puebla–Orizaba sin conexión. |
| **Geolocalización** | **HTML5 Geolocation API (`navigator.geolocation`)** | Con **modo simulado sobre el corredor Puebla–Orizaba** para pruebas en escritorio o cuando el usuario niegue permisos. |
| **Accesibilidad por Voz** | **Web Speech API (`SpeechRecognition` y `speechSynthesis`)** | Configurar idioma `es-MX`. Proveer *fallback* amigable a entrada de texto si el navegador no soporta reconocimiento de voz. |
| **Inteligencia Artificial** | **Google Gemini API (`gemini-2.5-flash`)** | Vía `@google/genai` o `fetch` directo. **Nunca exponer API Keys en el repositorio** (ver Sección 7). |
| **Enrutamiento** | **React Router (`HashRouter`)** | Usar `HashRouter` o fallback `404.html` para evitar errores 404 al recargar rutas en GitHub Pages. |
| **Íconos** | **`lucide-react`** | Íconos limpios, consistentes y con `aria-hidden="true"` cuando acompañan texto. |

---

## 3. Sistema de Diseño Visual (Fiel a los Bocetos + Accesibilidad)

El agente debe respetar la identidad visual definida en los bocetos y el logotipo oficial `Logo de RutaContigo con pin y carretera.png` (ubicar en `public/logo-rutacontigo.png`).

### 3.1. Paleta de Colores (Design Tokens)
Definir estos tokens en CSS/Tailwind:
- **Gradiente de marca (Headers, badges, ondas de voz):** `linear-gradient(135deg, #E6006B 0%, #6A1B7A 100%)`
- **Magenta primario:** `#E6006B` (hover `#C8005D`)
- **Morado profundo (Botones de voz, acciones secundarias, títulos):** `#5B1478` (hover `#480E60`)
- **Naranja de acción principal / Auxilio (CTAs críticos):** `#FF7A00` (hover `#E56C00`)
- **Alerta vial crítica:** Fondo `#FDECEC`, borde/texto `#C62828`
- **Alerta preventiva / Ubicación de trámite:** Fondo `#FFF6E5`, borde/texto `#B45309`
- **Modo Claro (predeterminado según bocetos):**
  - Fondo app: `#F6F5F9`
  - Superficie tarjetas: `#FFFFFF`
  - Texto principal: `#1A1625` | Texto secundario: `#524B63`
- **Modo Oscuro de Alto Contraste (requerido en propuesta para fatiga visual):**
  - Fondo app: `#0E0A14`
  - Superficie tarjetas: `#1B1426` con borde `#3A2B52`
  - Texto principal: `#FFFFFF` | Texto secundario: `#DDD6E8`
  - Garantizar ratio de contraste mínimo **WCAG AA (4.5:1)** y **AAA (7:1)** en botones críticos.

### 3.2. Layout y Ergonomía
- **Contenedor Mobile-First:** En escritorio, centrar la app en un contenedor responsivo tipo móvil (`max-w-[440px] mx-auto min-h-dvh shadow-2xl`) o permitir expansión limpia manteniendo la barra de navegación inferior accesible.
- **Esquinas y elevación:** Tarjetas con `rounded-2xl` o `rounded-3xl`, botones principales en formato *pill* (`rounded-full`) con altura mínima de **`48px`** (área táctil accesible para adultos mayores).
- **Indicador de red siempre visible:** Mostrar un indicador compacto y claro del estado de conexión (`En línea` en verde o `Modo Offline: GPS Satelital / Caché local` en ámbar/morado).
- **Cero texto basura:** Está **estrictamente prohibido** usar *Lorem ipsum*, texto en inglés en la interfaz o placeholders corruptos. Todo el texto visible debe estar en **español de México (`es-MX`)**, claro, empático y comprensible.

---

## 4. Estructura de Pantallas y Flujos Obligatorios

Implementar exactamente las pantallas reflejadas en los bocetos y el alcance MVP:

### 4.1. Pantalla de Bienvenida / Acceso (`/`)
- Logotipo oficial **RutaContigo** (pin con gradiente magenta-morado + iniciales `RC` + carretera) y cabecera ilustrada comunitaria inclusiva.
- Tres acciones principales apiladas:
  1. Botón naranja *pill*: **`INGRESAR`** (acceso rápido local sin fricción para MVP/demo).
  2. Botón blanco con borde magenta *pill*: **`REGISTRARSE`** (perfil básico local: nombre opcional y preferencias de accesibilidad).
  3. Botón morado *pill* con ícono de micrófono: **`Entrar con voz`** (activa saludo por TTS y abre directamente el asistente de voz o la app).

### 4.2. Barra de Navegación Inferior Persistente (4 pestañas)
Visible en todas las vistas internas:
1. **`Inicio`** (Hub "Trámites y Comunidad")
2. **`Rutas`** (Mapa, Ruta Directa y Navegación Corredor Puebla–Orizaba)
3. **`Trámites`** (Buscador y Simplificador de Requisitos)
4. **`Ajustes`** (Accesibilidad, Simulador Offline, Cola de Sincronización y API Key)

### 4.3. Hub `Inicio` — "Trámites y Comunidad" (`/inicio`)
- Header curvo con gradiente magenta-morado y título **"Trámites y Comunidad"** + acceso rápido al botón flotante/superior de micrófono (Asistente de Voz).
- **Tarjeta 1 — Simplificación de Trámites:** Ícono de documento en círculo degradado, descripción breve y botón morado **`Escuchar`** (TTS) + navegación a `/tramites`.
- **Tarjeta 2 — Eventos Comunitarios:** Tarjeta con imagen/ilustración comunitaria, resumen de jornadas activas en el corredor Puebla–Orizaba y botón *pill* con borde magenta **`Saber más`** (despliega vista con datos básicos: *qué, cuándo, dónde, para qué* y complementarios: *qué llevar, requisitos, apoyos, cómo participar*).
- **Tarjeta 3 — Canales de Auxilio (Tarjeta naranja destacada):** Acceso inmediato a teléfonos/canales de emergencia (911, CAPUFE 074, Cruz Roja, Ángeles Verdes 078), orientación de salud y protocolos de resguardo en carretera (100% disponibles offline).

### 4.4. Módulo `Rutas` — Mapa y Navegación Activa (`/rutas`)
Debe cubrir los dos estados mostrados en los bocetos:
1. **Vista de Planeación ("Tu Ruta Directa"):**
   - Header morado-magenta con botón de micrófono, avatar y buscador *pill*: `"¿A dónde quieres ir hoy?"`.
   - Mapa interactivo con ruta trazada en gradiente morado-magenta, pines de puntos de interés e íconos de incidencias viales (neblina, obra, incidente).
   - Cinta de estado sobre el panel inferior: `"Modo sin conexión activo"` (cuando aplique) o `"En línea"`.
   - *Bottom sheet* flotante: **"Tu Ruta Directa"**, tiempo estimado, interruptor **`Activar indicaciones por voz`**, botón naranja **`INICIAR RUTA`** y botón circular morado de bocina (TTS).
2. **Vista de Navegación Activa (ej. `Ruta Puebla - Orizaba`):**
   - Badges flotantes superiores: `Ruta Puebla - Orizaba (Activa)` y `Modo Offline: GPS Satelital` (o estado real).
   - Tarjeta flotante de alerta vial descartable: ej. **`Alerta en Ruta: Cumbres de Maltrata con neblina`** (y botón para reportar nueva incidencia por voz/texto).
   - Panel inferior: próxima indicación (`"Próxima: En 5 km Manténgase a la Derecha • 18 min restantes"`) y botón naranja ancho **`REPRODUCIR ALERTA POR VOZ`**.

### 4.5. Módulo `Trámites` — Consulta y Simplificación (`/tramites`)
- Header con gradiente magenta-morado, título **`Trámites`** y barra de búsqueda: `"Buscar trámite (ej. Acta, Apoyo, Credencial)"`.
- Catálogo precargado offline (mínimo 5 trámites reales y útiles en México/Puebla: *Credencial Nacional para Personas con Discapacidad*, *Acta de Nacimiento*, *Pensión para el Bienestar de Adultos Mayores*, *Atención Médica IMSS-Bienestar*, *Beca Benito Juárez / Apoyo Educativo*).
- **Vista de Detalle del Trámite:**
  - Explicación breve en lenguaje ciudadano.
  - Lista numerada y clara de requisitos (`1.`, `2.`, `3.`).
  - Botón morado ancho **`ESCUCHAR REQUISITOS`** (lee el contenido con Web Speech TTS).
  - Tarjeta inferior cálida **`¿Dónde realizarlo?`** con ubicaciones precargadas del corredor Puebla–Orizaba.
  - Acción adicional: **"Simplificar otro trámite o preguntar con IA"** (usa Gemini online o encola offline).

### 4.6. Vista / Modal Asistente de Voz Manos Libres (`/voz`)
- Mitad superior con gradiente magenta-morado, botón circular central de micrófono y visualización animada de ondas de sonido.
- Estado claro en pantalla: **`Habla ahora...`** / **`Te estoy escuchando`** + transcripción en tiempo real + caja de respuesta concisa (leída automáticamente por TTS).
- Si está offline, indicar claramente: *"Sin conexión: consulta guardada en la cola de sincronización y respuesta preliminar cargada desde guías locales"*.
- Botones grandes inferiores:
  - **`IR A NAVEGACIÓN`** (morado sólido).
  - **`BOTÓN DE EMERGENCIA (Auxilio)`** (morado/naranja de alto contraste que abre protocolos y marcación rápida).

### 4.7. Módulo `Ajustes` (`/ajustes`)
- **Accesibilidad:** Toggle de **Modo Oscuro de Alto Contraste**, tamaño de letra (`Normal` / `Grande`), velocidad de lectura por voz (TTS) y activación automática de audio.
- **Simulador de Operación Offline (Crítico para evaluación de hackatón):**
  - Interruptor manual **`Simular Modo Offline`** que desacopla las llamadas de red aunque el navegador tenga Wi-Fi.
  - Panel visible de la **Cola de Sincronización Diferida** mostrando los elementos pendientes (`pending`) y sincronizados (`synced`), con registro de hora y botón de sincronización manual/automática al restaurar la señal.
- **Configuración de Google Gemini (BYOK):** Campo seguro para ingresar/guardar/borrar la `Gemini API Key` en `localStorage` del navegador para pruebas en GitHub Pages sin exponer secretos en el código.

---

## 5. Reglas de Integración de Google Gemini (`src/services/geminiService.ts`)

Cuando hay conexión y una API key válida está disponible, **Google Gemini** actúa como núcleo de simplificación:

1. **System Prompt obligatorio:**
   - Rol: Asistente ciudadano empático, claro y conciso de **RutaContigo** para el corredor Puebla–Orizaba.
   - Reglas de salida: Oraciones cortas, cero jerga legal/burocrática, tono respetuoso, estructurado en pasos numerados y optimizado para ser leído en voz alta (evitar símbolos raros o Markdown excesivo en la versión TTS).
2. **Cinco tareas explícitas soportadas:**
   - **Simplificar trámites/convocatorias** a lenguaje ciudadano.
   - **Generar guías paso a paso** (requisitos, precauciones, a dónde acudir).
   - **Resumir reportes de estado de ruta** en formato estructurado: `{ tipoIncidencia, tramo, nivelRiesgo, accionPreventiva }`.
   - **Ordenar eventos comunitarios** en datos básicos (*qué, cuándo, dónde, para qué*) y complementarios (*qué llevar, requisitos, apoyos, cómo participar*).
   - **Adaptar respuesta para lectura por voz** (resumen breve de máximo 40–60 palabras para audio).
3. **Resiliencia y Fallback (Obligatorio):**
   - Si no hay internet (real o simulado): responder inmediatamente con coincidencia local en las guías precargadas y **agregar la solicitud/reporte a la Cola Diferida** para que Gemini la procese automáticamente al volver la señal.
   - Si no hay API Key configurada (o falla la cuota): mostrar un aviso discreto no bloqueante y activar un **motor de respuesta local inteligente** basado en los datos semilla para que la app nunca se rompa.

---

## 6. Arquitectura Offline-First y Cola de Sincronización (`Queue System`)

1. **Fuente única de conectividad (`useConnectivity`):**
   - Combina `navigator.onLine`, eventos `online`/`offline` del navegador y el estado del interruptor `simulateOffline` de Ajustes.
   - Fórmula: `isOnline = browserOnline && !simulateOffline`.
2. **Almacenamiento Local Persistente (`src/services/storageService.ts`):**
   - Persistir en IndexedDB (o `localStorage` con esquema versionado `rutacontigo_v1_`):
     - `tramites_cache`
     - `eventos_cache`
     - `rutas_corredor_cache` (coordenadas reales del corredor: Puebla → Amozoc → Acatzingo → Esperanza → Cumbres de Maltrata → Orizaba)
     - `auxilio_protocolos_cache`
     - `offline_queue` (array de `{ id, type: 'consulta' | 'reporte_ruta', payload, createdAt, status: 'pending' | 'syncing' | 'synced', aiResponse? }`)
3. **Sincronización Automática:**
   - Al pasar `isOnline` de `false` a `true`, un *effect* debe detectar elementos `pending` en `offline_queue`, procesarlos secuencialmente con `geminiService`, actualizar su estado a `synced`, guardar la respuesta y notificar al usuario visualmente (toast) y por voz (si TTS está activo).

---

## 7. Estructura de Carpetas Recomendada

Mantener el repositorio limpio y fácil de mantener:

```text
/
├── .github/
│   └── workflows/
│       └── deploy.yml          # Despliegue automático a GitHub Pages
├── public/
│   ├── logo-rutacontigo.png    # Logo oficial proporcionado por el equipo
│   └── icons/                  # Íconos PWA (192x192, 512x512)
├── src/
│   ├── components/
│   │   ├── layout/             # BottomNav, ConnectivityBanner, AppShell
│   │   ├── voice/              # VoiceButton, WaveformVisualizer, VoiceModal
│   │   ├── maps/               # CorridorMap (Leaflet + fallback offline)
│   │   └── common/             # Card, AccessibleButton, Toast
│   ├── pages/
│   │   ├── WelcomePage.tsx     # Bienvenida (Ingresar / Registrarse / Voz)
│   │   ├── HomePage.tsx        # Trámites y Comunidad + Canales de Auxilio
│   │   ├── RoutesPage.tsx      # Ruta Directa y Navegación Puebla–Orizaba
│   │   ├── ProceduresPage.tsx  # Buscador y Detalle Simplificado de Trámites
│   │   ├── EventsPage.tsx      # Eventos Comunitarios (Básico + Complementario)
│   │   ├── EmergencyPage.tsx   # Auxilio, Salud y Protocolos de Resguardo
│   │   └── SettingsPage.tsx    # Alto Contraste, Simulador Offline, Cola, API Key
│   ├── services/
│   │   ├── geminiService.ts    # Integración Gemini + prompts + fallback
│   │   ├── speechService.ts    # Wrapper Web Speech API (STT / TTS es-MX)
│   │   ├── storageService.ts   # Persistencia local + Cola Diferida
│   │   └── geoService.ts       # Geolocation API + simulación Puebla–Orizaba
│   ├── hooks/
│   │   ├── useConnectivity.ts
│   │   ├── useOfflineQueue.ts
│   │   └── useAccessibility.ts
│   ├── data/
│   │   ├── corridorPueblaOrizaba.ts
│   │   ├── tramitesSeed.ts
│   │   ├── eventosSeed.ts
│   │   └── auxilioSeed.ts
│   ├── types/
│   │   └── index.ts
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── AGENTS.md                   # Este archivo de reglas
├── README.md                   # Documentación del proyecto
├── vite.config.ts              # Config con base relativa y vite-plugin-pwa
└── package.json
```

---

## 8. Seguridad y Reglas de Despliegue en GitHub Pages

1. **Cero secretos en Git:**
   - **NUNCA** escribir claves de API reales (Google Gemini, Google Maps, etc.) dentro del código fuente ni subir archivos `.env`.
   - Incluir `.env`, `.env.local` y `dist/` en `.gitignore`.
   - Documentar `.env.example` solo con nombres de variables vacías (ej. `VITE_GEMINI_API_KEY=`).
   - En producción sobre GitHub Pages (sitio estático), la app debe permitir ingresar una clave de demostración en **Ajustes** (almacenada únicamente en el navegador local) y funcionar sin errores incluso sin clave gracias al modo offline/local.
2. **Configuración de Vite para GitHub Pages:**
   - Configurar `base: './'` (o `base: '/<NOMBRE_DEL_REPO>/'`) en `vite.config.ts` para que todos los assets, imágenes y Service Worker carguen correctamente en `https://<usuario>.github.io/<repo>/`.
   - Usar `HashRouter` para que el refresco de cualquier ruta nunca devuelva error 404.
3. **Automatización CI/CD (`.github/workflows/deploy.yml`):**
   - Al crear el proyecto, incluir un workflow de GitHub Actions que ejecute `npm ci` -> `npm run build` y publique la carpeta `dist/` usando `actions/deploy-pages@v4` en cada `push` a `main`.

---

## 9. Reglas de Comportamiento del Agente de IA en el IDE

### Qué SÍ debe hacer el agente
- Leer este `AGENTS.md` completo antes de crear o modificar archivos.
- Trabajar de forma incremental: primero estructura base + diseño + datos semilla offline -> luego rutas/mapa -> luego voz (STT/TTS) -> luego Gemini + cola diferida -> finalmente PWA y workflow de GitHub Pages.
- Verificar que todos los botones de voz y controles interactivos tengan `aria-label`, estados visuales claros (`focus-visible`) y contraste accesible en ambos temas (claro y oscuro).
- Ejecutar `npm run build` y validación de TypeScript (`tsc --noEmit`) después de cambios significativos para garantizar **cero errores de compilación**.
- Mantener los textos cortos, empáticos y verificados en español de México.

### Qué NO debe hacer el agente
- No introducir dependencias pesadas o backends obligatorios (Node/Express/Docker) que impidan el despliegue directo en GitHub Pages.
- No romper la navegación ni dejar botones "muertos" (toda acción visible en los bocetos debe responder con una funcionalidad real o flujo MVP completo).
- No bloquear la aplicación si el usuario niega permisos de GPS o micrófono, ni si el dispositivo está sin internet.
- No hardcodear API keys ni credenciales.

---

## 10. Criterios de Aceptación (Definition of Done)

Antes de marcar el MVP como terminado, verificar que se cumplan todos los puntos:

- [ ] `npm run build` compila limpio sin errores de TypeScript ni rutas rotas de assets.
- [ ] El despliegue en GitHub Pages carga correctamente el logo, estilos, fuentes y todas las pantallas sin errores 404.
- [ ] La paleta de colores (magenta `#E6006B`, morado `#5B1478`, naranja `#FF7A00`) y la estructura de pantallas coinciden con los bocetos de **RutaContigo**.
- [ ] El interruptor **Modo Oscuro de Alto Contraste** funciona globalmente manteniendo legibilidad completa.
- [ ] Al activar **Simular Modo Offline** en Ajustes (o desconectar la red real):
  - El indicador visual cambia inmediatamente a *Modo Offline*.
  - Se pueden seguir consultando trámites, eventos, canales de auxilio y la ruta precargada del corredor Puebla–Orizaba.
  - Al enviar una consulta o reporte de carretera offline, se guarda en la **Cola de Sincronización Diferida**.
  - Al restaurar la conexión, la cola se sincroniza automáticamente y muestra la respuesta procesada.
- [ ] Los botones **`Escuchar`**, **`ESCUCHAR REQUISITOS`** y **`REPRODUCIR ALERTA POR VOZ`** leen en voz alta en español (`es-MX`) sin errores.
- [ ] El asistente **`Habla ahora...`** captura voz (cuando el navegador lo soporta) y ofrece entrada alternativa por texto.