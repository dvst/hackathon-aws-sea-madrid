// Reglas de negocio sin interfaz: fechas, sugerencias, choques, iCalendar.

export const DIAS = ["Lu", "Ma", "Mi", "Ju", "Vi", "Sá", "Do"];
export const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio",
  "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

// Fechas como texto "AAAA-MM-DD" para evitar líos de zona horaria.
export const aFecha = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const deFecha = (s) => { const [a, m, d] = s.split("-").map(Number); return new Date(a, m - 1, d); };
export const sumarDias = (s, n) => { const d = deFecha(s); d.setDate(d.getDate() + n); return aFecha(d); };
export const diaSemana = (s) => (deFecha(s).getDay() + 6) % 7; // lunes = 0
export const lunes = (s) => sumarDias(s, -diaSemana(s));

/** 42 casillas (6 semanas) que cubren el mes de la fecha dada. */
export function casillasMes(s) {
  const primero = s.slice(0, 8) + "01";
  const inicio = lunes(primero);
  return Array.from({ length: 42 }, (_, i) => sumarDias(inicio, i));
}

export const delDia = (eventos, fecha) =>
  eventos.filter((e) => e.fecha === fecha).sort((a, b) => a.inicio.localeCompare(b.inicio));

/** Dos eventos chocan si son el mismo día y sus horas se solapan. */
export function choques(eventos) {
  const pares = [];
  for (const a of eventos) for (const b of eventos)
    if (a.id < b.id && a.fecha === b.fecha && a.inicio < b.fin && b.inicio < a.fin) pares.push([a, b]);
  return pares;
}

/**
 * Puntuación explicable: 3 por tema elegido, +1 por inscripción y +2 por asistencia
 * previas en ese tema (máximo 5 por tema), y +2 por cada amigo que va (máximo 4).
 */
export function sugerir(eventos, usuario, hoy, amigos = [], maximo = 3) {
  const historial = {};
  for (const e of eventos) {
    const yo = e.inscritos.find((p) => p.nombre === usuario.nombre);
    if (!yo) continue;
    for (const t of e.temas) historial[t] = Math.min(5, (historial[t] || 0) + (yo.asistio ? 2 : 1));
  }
  return eventos
    .filter((e) => e.fecha >= hoy && !e.inscritos.some((p) => p.nombre === usuario.nombre))
    .map((e) => {
      let puntos = 0;
      const motivos = [];
      for (const t of e.temas) {
        if (usuario.intereses.includes(t)) { puntos += 3; motivos.push(`te interesa ${t}`); }
        if (historial[t]) { puntos += historial[t]; motivos.push(`ya fuiste a eventos de ${t}`); }
      }
      const van = e.inscritos.filter((p) => amigos.includes(p.nombre)).length;
      if (van) { puntos += Math.min(4, 2 * van); motivos.push(van === 1 ? "va un amigo" : `van ${van} amigos`); }
      return { evento: e, puntos, motivo: motivos.join(" · ") };
    })
    .filter((s) => s.puntos > 0)
    .sort((a, b) => b.puntos - a.puntos || a.evento.fecha.localeCompare(b.evento.fecha))
    .slice(0, maximo);
}

// ---- iCalendar (RFC 5545) y Google Calendar ----

const utc = (fecha, hora) => {
  // Madrid en diciembre es UTC+1: suficiente para la demo.
  const d = new Date(`${fecha}T${hora}:00+01:00`);
  return d.toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
};
const escapar = (t) => t.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");

export function generarIcs(eventos, nombre = "SEA") {
  const sello = utc("2026-12-04", "12:00");
  const lineas = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//SEA//ES", `X-WR-CALNAME:${escapar(nombre)}`];
  for (const e of eventos) lineas.push("BEGIN:VEVENT", `UID:${e.id}@sea`, `DTSTAMP:${sello}`,
    `DTSTART:${utc(e.fecha, e.inicio)}`, `DTEND:${utc(e.fecha, e.fin)}`,
    `SUMMARY:${escapar(e.titulo)}`, `LOCATION:${escapar(e.lugar)}`, "END:VEVENT");
  lineas.push("END:VCALENDAR");
  return lineas.join("\r\n") + "\r\n";
}

export function descargar(nombreArchivo, texto) {
  const url = URL.createObjectURL(new Blob([texto], { type: "text/calendar" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: nombreArchivo });
  a.click();
  URL.revokeObjectURL(url);
}

export const enlaceGoogle = (e) => "https://calendar.google.com/calendar/render?" + new URLSearchParams({
  action: "TEMPLATE", text: e.titulo, location: e.lugar,
  dates: `${utc(e.fecha, e.inicio)}/${utc(e.fecha, e.fin)}`,
});
