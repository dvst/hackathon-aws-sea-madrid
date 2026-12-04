// Estadísticas de asistencia al estilo Meetup, para eventos, clubes y la vista de administración.

export const presentes = (e) => e.inscritos.filter((p) => p.asistio).length;

export function valoracionMedia(e) {
  const notas = Object.values(e.valoraciones);
  return notas.length ? notas.reduce((a, b) => a + b, 0) / notas.length : null;
}

/** Asistencia de un conjunto de eventos ya celebrados. */
export function tasaAsistencia(eventos) {
  const inscritos = eventos.reduce((n, e) => n + e.inscritos.length, 0);
  const asistieron = eventos.reduce((n, e) => n + presentes(e), 0);
  return { inscritos, asistieron, porcentaje: inscritos ? Math.round((100 * asistieron) / inscritos) : 0 };
}

/** Historial de un club: cuántos eventos ha hecho y qué asistencia tiene. */
export function historialClub(eventos, club, hoy) {
  const celebrados = eventos.filter((e) => e.club === club && e.fecha < hoy);
  return { eventos: celebrados.length, ...tasaAsistencia(celebrados) };
}

/** Filas para la tabla de la vista de administración. */
export function resumenEventos(eventos, hoy) {
  return eventos
    .map((e) => ({
      evento: e,
      celebrado: e.fecha <= hoy,
      inscritos: e.inscritos.length,
      asistieron: presentes(e),
      espera: e.espera.length,
      ocupacion: Math.round((100 * e.inscritos.length) / e.aforo),
      valoracion: valoracionMedia(e),
    }))
    .sort((a, b) => (b.evento.fecha + b.evento.inicio).localeCompare(a.evento.fecha + a.evento.inicio));
}
