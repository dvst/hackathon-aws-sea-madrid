// Datos de demostración. Todo es ficticio salvo el evento "e0" y vive en memoria.

export const HOY = "2026-12-04";

// Clubes de emprendimiento de las universidades de SEA. Nombres de ejemplo.
export const CLUBES = {
  uc3m: { nombre: "AWS Student Builder Group", universidad: "UC3M", color: "#1f6feb" },
  upm: { nombre: "Club de emprendimiento UPM", universidad: "UPM", color: "#0e9f8e" },
  icade: { nombre: "Club de emprendimiento ICADE", universidad: "ICADE", color: "#b5475b" },
  ucjc: { nombre: "Club de emprendimiento UCJC", universidad: "UCJC", color: "#7a5af5" },
  ucm: { nombre: "Club de emprendimiento UCM", universidad: "UCM", color: "#c2410c" },
  uem: { nombre: "Club de emprendimiento UE", universidad: "Universidad Europea", color: "#0f766e" },
  cunef: { nombre: "Club de emprendimiento CUNEF", universidad: "CUNEF", color: "#334155" },
};

export const TEMAS = ["cloud", "ia", "programacion", "emprendimiento", "finanzas", "networking"];

// Quién puede usar la demo. "nombre" es también su identidad en la red social.
export const USUARIOS = {
  ana: { nombre: "Ana López", rol: "estudiante", club: "uc3m", intereses: ["ia", "cloud"] },
  pres: { nombre: "Presidencia UC3M", rol: "presidencia", club: "uc3m", intereses: [] },
  admin: { nombre: "Admin SEA", rol: "admin", club: null, intereses: [] },
};

// Participantes inventados y su universidad.
export const PERSONAS = {
  "Ana López": "uc3m", Lucía: "upm", Marcos: "uc3m", Irene: "icade", Pablo: "ucm",
  Sara: "cunef", Diego: "uem", Nora: "ucjc", Hugo: "upm", Elena: "ucm", Raúl: "icade",
};
const GENTE = Object.keys(PERSONAS).slice(1);

// Red social inicial: amistades aceptadas y solicitudes pendientes.
export const AMISTADES = [["Ana López", "Lucía"], ["Ana López", "Marcos"], ["Lucía", "Hugo"]];
export const SOLICITUDES = [{ de: "Irene", para: "Ana López" }];

/** Crea un evento. Los inscritos rotan para que cada evento tenga gente distinta. */
function ev(id, club, titulo, fecha, inicio, fin, lugar, temas, aforo, inscritos = 0) {
  const desde = Number(id.slice(1)) % GENTE.length;
  const nombres = Array.from({ length: inscritos }, (_, i) => GENTE[(desde + i) % GENTE.length]);
  return {
    id, club, titulo, fecha, inicio, fin, lugar, temas, aforo,
    // En eventos pasados asistió 3 de cada 4 inscritos.
    inscritos: nombres.map((nombre, i) => ({ nombre, asistio: fecha < HOY && i % 4 !== 3 })),
    espera: [],
    comentarios: [],
    valoraciones: {}, // nombre -> estrellas (1 a 5)
  };
}

const EJEMPLOS = [
  { ...ev("e0", "uc3m", "Hackathon AWS x SEA", "2026-12-04", "18:00", "21:00",
    "UC3M Puerta de Toledo, aula 0.A.07", ["cloud", "ia", "programacion"], 60, 9), real: true },
  ev("e1", "upm", "Taller: tu primer MVP", "2026-12-01", "17:00", "19:00", "UPM, Campus Sur", ["emprendimiento", "programacion"], 30, 8),
  ev("e2", "cunef", "Finanzas para startups", "2026-12-02", "18:00", "19:30", "CUNEF, Ciudad Universitaria", ["finanzas", "emprendimiento"], 80, 10),
  ev("e3", "icade", "Pitch night", "2026-12-03", "19:00", "21:00", "ICADE, Alberto Aguilera", ["emprendimiento", "networking"], 40, 6),
  ev("e4", "uc3m", "Reunión de coordinación SEA", "2026-12-04", "10:00", "11:00", "UC3M, Getafe", ["networking"], 15, 5),
  ev("e5", "ucm", "Open banking y pagos", "2026-12-04", "13:30", "15:00", "UCM, Somosaguas", ["finanzas"], 50, 4),
  ev("e6", "uem", "IA generativa para negocios", "2026-12-04", "18:30", "20:00", "UE, Villaviciosa de Odón", ["ia", "emprendimiento"], 60, 7),
  ev("e7", "uc3m", "Amazon Bedrock en la práctica", "2026-12-09", "18:00", "20:00", "UC3M, Leganés", ["ia", "cloud"], 4, 4),
  ev("e8", "ucjc", "Cómo validar una idea", "2026-12-09", "18:30", "20:00", "UCJC, Villafranca del Castillo", ["emprendimiento"], 35, 3),
  ev("e9", "cunef", "Datos y mercados", "2026-12-11", "17:00", "18:30", "CUNEF", ["finanzas", "programacion"], 40, 2),
  ev("e10", "upm", "Visión por computador", "2026-12-15", "18:00", "19:30", "UPM, ETSIT", ["ia"], 60, 7),
  ev("e11", "icade", "Networking SEA de fin de año", "2026-12-18", "19:00", "22:00", "ICADE", ["networking"], 120, 10),
  ev("e13", "uc3m", "Introducción a AWS", "2026-11-26", "17:30", "19:00", "UC3M, Leganés", ["cloud"], 40, 9),
  ev("e14", "ucm", "Café emprendedor", "2026-11-25", "11:00", "12:30", "UCM, Moncloa", ["networking", "emprendimiento"], 30, 6),
  ev("e15", "uem", "Diseño de producto", "2026-11-27", "18:00", "19:30", "UE, Alcobendas", ["emprendimiento"], 30, 5),
  ev("e16", "ucjc", "No-code para fundadores", "2026-11-24", "18:00", "19:30", "UCJC", ["programacion", "emprendimiento"], 25, 4),
  ev("e12", "ucm", "Demo day interuniversitario", "2026-12-22", "17:00", "20:00", "UCM, Moncloa", ["emprendimiento", "finanzas"], 80, 5),
];

// Historial de Ana para que la demo tenga puntos, valoraciones y conversación.
const ajustes = {
  e1: (e) => ({ ...e, inscritos: [...e.inscritos, { nombre: "Ana López", asistio: true }],
    valoraciones: { "Ana López": 5, Marcos: 4, Hugo: 5 } }),
  e3: (e) => ({ ...e, inscritos: [...e.inscritos, { nombre: "Ana López", asistio: true }],
    valoraciones: { Irene: 4, Raúl: 3 },
    comentarios: [{ autor: "Ana López", texto: "¡Gran ambiente! ¿Habrá segunda edición?", hora: "21:10" }] }),
  e2: (e) => ({ ...e, valoraciones: { Sara: 5, Diego: 4, Nora: 4 } }),
  e0: (e) => ({ ...e, comentarios: [
    { autor: "Lucía", texto: "¿Hay que traer portátil?", hora: "12:02" },
    { autor: "Presidencia UC3M", texto: "Sí, y los créditos de AWS los damos allí.", hora: "12:15" }] }),
};
export const EVENTOS = EJEMPLOS.map((e) => (ajustes[e.id] ? ajustes[e.id](e) : e));
