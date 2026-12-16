# Biblioteca de Maria

Aplicación web personal para gestionar libros leídos y pendientes de lectura. Funciona como PWA (Progressive Web App), por lo que puede instalarse en móvil o escritorio y usarse sin conexión.

## Tecnologías

- **Frontend**: HTML + CSS + JavaScript vanilla (sin frameworks)
- **Autenticación**: Firebase Authentication (email/contraseña)
- **Base de datos**: Firebase Realtime Database (REST API)
- **Offline**: Service Worker + localStorage como caché local
- **Gráficos**: Chart.js 4.4
- **Tipografías**: Bebas Neue, DM Sans, DM Mono (Google Fonts)

## Estructura de ficheros

```
biblioteca/
├── index.html      # Toda la aplicación (HTML, CSS y JS en un único fichero)
├── logo.png        # Icono de la app (header, favicon y PWA)
├── manifest.json   # Configuración PWA
└── sw.js           # Service Worker para caché offline
```

## Autenticación

La app requiere login con email y contraseña (Firebase Authentication). Al cerrar sesión, el formulario se limpia automáticamente.

Para acceder desde un navegador nuevo hay que introducir las credenciales manualmente; no se recuerdan entre sesiones.

## Funcionalidades

### Pestañas
- **Leídos**: biblioteca principal con los libros terminados
- **Pendientes**: lista de libros por leer
- **Estadísticas**: resumen visual de hábitos de lectura

### Vista de leídos
- Libros agrupados por autor en orden alfabético
- Grupos colapsados por defecto, desplegables al pulsar
- Dentro de cada autor los libros se ordenan por fecha de lectura (más reciente primero)
- Filtro por valoración (emojis de color)
- Búsqueda por título o autor

### Detalle de libro
Al pulsar una tarjeta se abre el modal de detalle con todos los campos del libro. Al final aparece el campo **Última modificación** (no editable) con la fecha de `updatedAt` o `fechaCreacion` si el primero no existe.

### Autocompletado de autor

Al escribir en el campo **Autor** del formulario de añadir/editar libro aparece un dropdown con sugerencias filtradas de los autores ya registrados en la base de datos:

- Búsqueda por substring (no solo por inicio del nombre)
- El texto coincidente se resalta en rojo dentro de cada opción
- Los autores aparecen deduplicados y ordenados alfabéticamente — si un autor tiene varios libros, aparece una sola vez en la lista
- Se puede seleccionar con tap/clic o con teclado (↑↓ para navegar, Enter para confirmar, Escape para cerrar)
- Optimizado para móvil y tableta: áreas de tap amplias y dropdown de altura reducida para no solaparse con el teclado virtual

El campo sigue admitiendo texto libre, de modo que se puede introducir un autor nuevo que aún no esté en la biblioteca.

### Ficha de libro
Cada libro almacena los siguientes campos:

| Campo | Descripción |
|---|---|
| `titulo` | Título del libro (obligatorio) |
| `autor` | Nombre del autor |
| `estado` | `leido` o `pendiente` |
| `fechaInicioLectura` | Fecha de inicio de lectura, en formato `YYYY-MM-DD` |
| `fechaLectura` | Fecha de fin de lectura, en formato `YYYY-MM-DD` |
| `valoracion` | `morado`, `rojo`, `naranja`, `amarillo` o `verde` |
| `valoracionTexto` | Valoración libre en texto |
| `personajes` | Array de objetos `{nombre, descripcion, tipo}` (`protagonista` u `otro`) |
| `trama` | Reseña personal |
| `palabrasClave` | Array de etiquetas |
| `fechaCreacion` | Timestamp de creación (Unix ms) |
| `updatedAt` | Timestamp de última modificación (Unix ms) |

### Sistema de valoración

El color de la barra lateral izquierda de cada tarjeta indica la valoración:

| Color | Significado |
|---|---|
| 🟣 Morado | Me encanta |
| 🔴 Rojo | Me gusta mucho |
| 🟠 Naranja | Me gusta algo |
| 🟡 Amarillo | Me gusta poco |
| 🟢 Verde | No me gusta nada |

Además de la valoración por color, cada libro puede incluir una **valoración libre en texto**.

### Estadísticas
- Tarjetas de resumen (total leídos, leídos en el período, pendientes)
- Gráfico de dona por valoración
- Gráfico de barras por año
- Top autores y top palabras clave
- Agrupación de libros por valoración (respeta el filtro de período activo)

### Recientes
El botón **🕐 Recientes** del header despliega un panel con los 10 últimos libros modificados, ordenados por `updatedAt`. Cada fila muestra título, autor, punto de color de valoración y fecha de modificación. Al pulsar un libro se abre su detalle. En móvil el panel ocupa todo el ancho de la pantalla. El botón **Instalar** se oculta en móvil para no saturar el header.

### Importar desde Trello
Es posible importar una biblioteca desde un CSV exportado de Trello usando el botón **Importar** del header.

### Notificaciones
La app muestra un toast de confirmación al guardar o eliminar un libro, adaptado a pantallas móviles.

## Base de datos (Firebase)

La URL de la base de datos está definida en `index.html`:

```javascript
const DB_URL = 'https://biblioteca-654fc-default-rtdb.europe-west1.firebasedatabase.app';
```

Los libros se almacenan bajo el nodo `/libros` con la siguiente estructura:

```json
{
  "-NxABC123": {
    "titulo": "El nombre del viento",
    "autor": "Patrick Rothfuss",
    "estado": "leido",
    "fechaInicioLectura": "2024-03-15",
    "fechaLectura": "2024-03-15",
    "valoracion": "morado",
    "valoracionTexto": "Una obra maestra de la fantasía épica.",
    "personajes": [
      { "nombre": "Kvothe", "descripcion": "Protagonista y narrador", "tipo": "protagonista" }
    ],
    "trama": "Historia de un mago legendario...",
    "palabrasClave": ["fantasía", "magia"],
    "fechaCreacion": 1710500000000,
    "updatedAt": 1750896000000
  }
}
```

En los libros antiguos que no tengan `fechaInicioLectura`, la aplicación usa su `fechaLectura` como fecha de inicio.

### Reglas de seguridad

Las reglas de Firebase restringen el acceso únicamente al UID del usuario autorizado:

```json
{
  "rules": {
    "libros": {
      ".read": "auth != null && auth.uid === 'UID_DEL_USUARIO'",
      ".write": "auth != null && auth.uid === 'UID_DEL_USUARIO'"
    },
    ".read": false,
    ".write": false
  }
}
```

## Modo offline

El Service Worker cachea todos los assets estáticos. Si no hay conexión:
- Se muestra el aviso `⚠️ Sin conexión` en el header
- Los datos se sirven desde `localStorage`
- Los cambios realizados sin conexión **no se sincronizan** al volver a tener red

## Ejecutar en local

Cualquier servidor HTTP estático sirve. Con Python:

```bash
python -m http.server 8080
```

Abrir en el navegador: `http://localhost:8080`

## Actualizar la caché del Service Worker

Cada vez que se modifica `index.html` hay que incrementar la versión en `sw.js`:

```javascript
const CACHE = 'bib-v23'; // incrementar este número
```

Y recargar con **Ctrl+Shift+R** en el navegador.
