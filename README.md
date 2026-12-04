# SEA · Calendario de clubes (demo estática)

Prototipo para la presentación. Sin backend: los datos viven en memoria.

    npm install
    npm run dev      # http://localhost:5173
    npm run build    # dist/index.html, un único archivo

## Stack
- Vite + React 19, JavaScript, CSS con variables (sin librerías de UI).
- vite-plugin-singlefile: el build es un solo HTML que se abre sin servidor.
- Despliegue: subir dist/ a S3 + CloudFront, o AWS Amplify Hosting.

## Estructura
- src/datos.js: clubes, temas, usuarios y eventos de ejemplo.
- src/logica.js: fechas, sugerencias, coincidencias, .ics y Google Calendar.
- src/componentes/: Lateral, Vistas (día, semana, mes), Asistente, Detalle, Suscripcion.
- src/estilos.css: colores en :root.

Solo "Hackathon AWS x SEA" (4/12/2026) es real; el resto son ejemplos.
# hackathon-aws-sea-madrid
