// Estado de la demo y todas las acciones que lo cambian.
// Los componentes nunca modifican datos directamente: llaman a hacer({ tipo, ... }).

import { AMISTADES, EVENTOS, SOLICITUDES, USUARIOS } from "./datos.js";

export const estadoInicial = {
  eventos: EVENTOS,
  usuarios: USUARIOS,
  amistades: AMISTADES,   // pares [a, b] de nombres
  solicitudes: SOLICITUDES, // { de, para }
  premios: [],            // { persona, premio, motivo }
};

/** Aplica un cambio a un único evento. */
const enEvento = (estado, id, cambio) => ({
  ...estado,
  eventos: estado.eventos.map((e) => (e.id === id ? cambio(e) : e)),
});

export function reducir(estado, a) {
  switch (a.tipo) {
    // ---- Inscripción y asistencia (meetup) ----
    case "apuntar":
      return enEvento(estado, a.evento, (e) => e.inscritos.length >= e.aforo
        ? { ...e, espera: [...e.espera, a.persona] }
        : { ...e, inscritos: [...e.inscritos, { nombre: a.persona, asistio: false }] });

    case "cancelar": // la primera persona en espera ocupa la plaza
      return enEvento(estado, a.evento, (e) => {
        const resto = e.inscritos.filter((p) => p.nombre !== a.persona);
        const [siguiente, ...espera] = e.espera;
        return siguiente
          ? { ...e, inscritos: [...resto, { nombre: siguiente, asistio: false }], espera }
          : { ...e, inscritos: resto };
      });

    case "salirEspera":
      return enEvento(estado, a.evento, (e) => ({ ...e, espera: e.espera.filter((n) => n !== a.persona) }));

    case "alternarAsistencia":
      return enEvento(estado, a.evento, (e) => ({
        ...e, inscritos: e.inscritos.map((p) => (p.nombre === a.persona ? { ...p, asistio: !p.asistio } : p)),
      }));

    case "valorar":
      return enEvento(estado, a.evento, (e) => ({ ...e, valoraciones: { ...e.valoraciones, [a.persona]: a.estrellas } }));

    case "comentar":
      return enEvento(estado, a.evento, (e) => ({
        ...e, comentarios: [...e.comentarios, { autor: a.persona, texto: a.texto, hora: a.hora }],
      }));

    case "crearEvento":
      return { ...estado, eventos: [...estado.eventos, a.evento] };

    // ---- Perfil ----
    case "intereses":
      return { ...estado, usuarios: { ...estado.usuarios, [a.usuario]: { ...estado.usuarios[a.usuario], intereses: a.intereses } } };

    // ---- Red social ----
    case "pedirAmistad":
      return { ...estado, solicitudes: [...estado.solicitudes, { de: a.de, para: a.para }] };

    case "aceptarAmistad":
      return {
        ...estado,
        solicitudes: estado.solicitudes.filter((s) => !(s.de === a.de && s.para === a.para)),
        amistades: [...estado.amistades, [a.de, a.para]],
      };

    case "rechazarAmistad":
      return { ...estado, solicitudes: estado.solicitudes.filter((s) => !(s.de === a.de && s.para === a.para)) };

    // ---- Gamificación ----
    case "premiar":
      return { ...estado, premios: [...estado.premios, { persona: a.persona, premio: a.premio, motivo: a.motivo }] };

    default:
      throw new Error(`Acción desconocida: ${a.tipo}`);
  }
}
