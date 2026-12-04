// Gamificación: puntos, niveles e insignias. Se calcula a partir de los eventos,
// así que no hay que guardar puntos en ningún sitio.

import { amigosDe } from "./social.js";

export const PUNTOS = {
  asistir: 10,      // asistencia confirmada
  inscribirse: 2,   // inscripción en un evento (aunque aún no se haya celebrado)
  valorar: 2,       // valorar un evento al que fue
  comentar: 1,      // participar en la conversación (máximo 3 por evento)
  conAmigos: 3,     // asistir a un evento al que también fue un amigo
};

export const NIVELES = [
  { nombre: "Recién llegado", desde: 0 },
  { nombre: "Activo", desde: 30 },
  { nombre: "Embajador", desde: 80 },
  { nombre: "Leyenda SEA", desde: 150 },
];

export const PREMIOS = ["Créditos AWS de 100 USD", "Entrada preferente", "Merchandising SEA", "Mentoría 1:1"];

// Cada insignia es una regla sobre el resumen de actividad de la persona.
export const INSIGNIAS = [
  { id: "primera", nombre: "Primera vez", descripcion: "Asistir a un evento", cumple: (r) => r.asistencias >= 1 },
  { id: "constante", nombre: "Constante", descripcion: "Asistir a 3 eventos", cumple: (r) => r.asistencias >= 3 },
  { id: "explorador", nombre: "Explorador", descripcion: "Eventos de 3 universidades", cumple: (r) => r.universidades >= 3 },
  { id: "social", nombre: "Social", descripcion: "Tener 3 amigos", cumple: (r) => r.amigos >= 3 },
  { id: "voz", nombre: "Voz activa", descripcion: "Comentar en 2 eventos", cumple: (r) => r.eventosComentados >= 2 },
  { id: "critico", nombre: "Crítico", descripcion: "Valorar 2 eventos", cumple: (r) => r.valoraciones >= 2 },
];

/** Resume la actividad de una persona y la convierte en puntos. */
export function puntuar(persona, estado) {
  const amigos = amigosDe(estado.amistades, persona);
  const r = { asistencias: 0, inscripciones: 0, valoraciones: 0, eventosComentados: 0,
    comentarios: 0, conAmigos: 0, universidades: 0, amigos: amigos.length };
  const clubes = new Set();

  for (const e of estado.eventos) {
    const yo = e.inscritos.find((p) => p.nombre === persona);
    if (yo) r.inscripciones++;
    if (yo?.asistio) {
      r.asistencias++;
      clubes.add(e.club);
      if (e.inscritos.some((p) => p.asistio && amigos.includes(p.nombre))) r.conAmigos++;
    }
    if (e.valoraciones[persona]) r.valoraciones++;
    const mios = e.comentarios.filter((c) => c.autor === persona).length;
    if (mios) r.eventosComentados++;
    r.comentarios += Math.min(mios, 3);
  }
  r.universidades = clubes.size;

  const desglose = [
    ["Asistencias", r.asistencias * PUNTOS.asistir],
    ["Inscripciones", r.inscripciones * PUNTOS.inscribirse],
    ["Valoraciones", r.valoraciones * PUNTOS.valorar],
    ["Comentarios", r.comentarios * PUNTOS.comentar],
    ["Con amigos", r.conAmigos * PUNTOS.conAmigos],
  ];
  const puntos = desglose.reduce((suma, [, p]) => suma + p, 0);
  const nivel = [...NIVELES].reverse().find((n) => puntos >= n.desde);
  const siguiente = NIVELES[NIVELES.indexOf(nivel) + 1];
  const insignias = INSIGNIAS.map((i) => ({ ...i, conseguida: i.cumple(r) }));
  return { persona, puntos, nivel, siguiente, desglose, insignias, resumen: r };
}

/** Clasificación de todos los que han participado en algo. */
export function ranking(estado) {
  const personas = new Set(estado.eventos.flatMap((e) => e.inscritos.map((p) => p.nombre)));
  return [...personas]
    .map((p) => puntuar(p, estado))
    .sort((a, b) => b.puntos - a.puntos || a.persona.localeCompare(b.persona));
}
