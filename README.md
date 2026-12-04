# SEA · Calendario de clubes (demo estática)

Prototipo para la presentación del Hackathon AWS x SEA. Sin backend: los datos son
de ejemplo y viven en memoria, así que al recargar la página todo vuelve al inicio.

    npm install
    npm run dev      # http://localhost:5173
    npm run build    # dist/index.html, un único archivo

## Qué se puede demostrar

| Pantalla | Funciones |
| --- | --- |
| Calendario (`#calendario`) | Vistas de día, semana y mes; filtro por universidad; sugerencias; amigos que van; suscripción .ics y Google Calendar |
| Ficha de un evento | Inscripción con aforo y lista de espera; quién va (amigos primero); conversación; check-in con código; valoración; pasar lista |
| Comunidad (`#comunidad`) | Perfil con puntos, nivel e insignias; amigos y su próximo evento; solicitudes; "quizás conozcas"; clasificación |
| Administración (`#admin`) | Indicadores de asistencia; asistencia por universidad; tabla de eventos; premiar a los más activos; crear eventos; coincidencias |

Con el selector "Ver como" se cambia de usuario:

- **Ana López** (estudiante): calendario y comunidad.
- **Presidencia UC3M**: además, administración de su club y pasar lista.
- **Admin SEA**: administración de todos los clubes.

## Guion de demo (3 minutos)

1. Como Ana: en la vista semanal se ve "van tus amigos" en el Hackathon AWS x SEA.
2. Abrir el hackathon: "Me apunto", escribir en la conversación, check-in con `E0-SEA` y valorar.
3. Comunidad: suben los puntos; aceptar la solicitud de Irene; añadir a alguien de "quizás conozcas".
4. Ver como Admin SEA → Administración: asistencia por universidad, premiar al primero y crear un evento.

## Estructura

```text
src/
  App.jsx              navegación entre pantallas y "Ver como"
  estado.js            estado de la demo y TODAS las acciones que lo cambian
  datos.js             clubes, personas, amistades y eventos de ejemplo
  logica.js            fechas, sugerencias, coincidencias, .ics y Google Calendar
  funciones/           reglas sin interfaz, fáciles de leer y de probar
    gamificacion.js    puntos, niveles, insignias, premios y clasificación
    social.js          amigos, amigos que van y "quizás conozcas"
    meetup.js          asistencia, valoraciones e historial de cada club
  pantallas/           una por pestaña
    Calendario.jsx
    Comunidad.jsx
    Admin.jsx
  componentes/         piezas reutilizables
    Lateral.jsx, Vistas.jsx, Asistente.jsx, Detalle.jsx, Suscripcion.jsx, Avatares.jsx
  estilos.css          colores en :root
```

Regla: las pantallas y componentes **muestran** datos; los cambios se piden con
`hacer({ tipo: "...", ... })` y se resuelven en `estado.js`. Los cálculos
(puntos, estadísticas, sugerencias) están en `funciones/` y `logica.js`.

## Cómo se puntúa

| Acción | Puntos |
| --- | --- |
| Asistir a un evento | 10 |
| Inscribirse | 2 |
| Valorar un evento al que fuiste | 2 |
| Comentar (máximo 3 por evento) | 1 |
| Asistir a un evento al que también fue un amigo | 3 |

Niveles: Recién llegado (0), Activo (30), Embajador (80), Leyenda SEA (150).
Se cambian en `PUNTOS`, `NIVELES`, `INSIGNIAS` y `PREMIOS` de `funciones/gamificacion.js`.

## Cómo añadir algo

- **Una acción nueva** (por ejemplo, "guardar evento"): añade un `case` en `estado.js`
  y llama a `hacer({ tipo: "guardar", ... })` desde el componente.
- **Una insignia**: añade un objeto a `INSIGNIAS` con su regla `cumple`.
- **Una pantalla**: crea `src/pantallas/Nueva.jsx` y regístrala en `PANTALLAS` de `App.jsx`
  (con `roles` si es restringida).

## Stack y despliegue

- Vite + React 19, JavaScript y CSS propio con variables, sin librerías de interfaz.
- `vite-plugin-singlefile`: el build es un solo HTML que se abre sin servidor.
- Despliegue: subir `dist/` a S3 + CloudFront, o a AWS Amplify Hosting.

## Límites de la demo

- Solo "Hackathon AWS x SEA" (4/12/2026) es real; el resto son eventos y personas inventados.
- No hay inicio de sesión real ni permisos en servidor: el selector "Ver como" es solo para la demo.
- Una versión real necesitaría backend (por ejemplo API Gateway, Lambda, DynamoDB y Cognito),
  consentimiento para la red social y la gamificación, y aviso de privacidad (RGPD).
