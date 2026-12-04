// Red social entre participantes: amigos, solicitudes y sugerencias de contactos.

export const amigosDe = (amistades, persona) =>
  amistades.filter((par) => par.includes(persona)).map(([a, b]) => (a === persona ? b : a));

/** Amigos inscritos en un evento. */
export const amigosQueVan = (evento, amigos) =>
  evento.inscritos.map((p) => p.nombre).filter((n) => amigos.includes(n));

/** Próximo evento al que va cada amigo, para la lista de amigos. */
export function proximoDe(eventos, persona, hoy) {
  return eventos
    .filter((e) => e.fecha >= hoy && e.inscritos.some((p) => p.nombre === persona))
    .sort((a, b) => (a.fecha + a.inicio).localeCompare(b.fecha + b.inicio))[0];
}

/** Personas con las que coincidiste en eventos y aún no son amigas ni tienen solicitud. */
export function quizasConozcas(estado, persona, maximo = 4) {
  const amigos = amigosDe(estado.amistades, persona);
  const pendientes = estado.solicitudes.flatMap((s) => (s.de === persona ? [s.para] : s.para === persona ? [s.de] : []));
  const coincidencias = {};
  for (const e of estado.eventos) {
    if (!e.inscritos.some((p) => p.nombre === persona)) continue;
    for (const p of e.inscritos)
      if (p.nombre !== persona && !amigos.includes(p.nombre) && !pendientes.includes(p.nombre))
        coincidencias[p.nombre] = (coincidencias[p.nombre] || 0) + 1;
  }
  return Object.entries(coincidencias)
    .sort((a, b) => b[1] - a[1])
    .slice(0, maximo)
    .map(([nombre, eventos]) => ({ nombre, eventos }));
}
