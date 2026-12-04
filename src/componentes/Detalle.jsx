import { useState } from "react";
import { CLUBES, HOY } from "../datos.js";
import { descargar, enlaceGoogle, generarIcs } from "../logica.js";
import { PUNTOS } from "../funciones/gamificacion.js";
import { historialClub, presentes, valoracionMedia } from "../funciones/meetup.js";
import { amigosQueVan } from "../funciones/social.js";
import Avatares, { Avatar } from "./Avatares.jsx";

/** Ficha de un evento al estilo Meetup: quién va, amigos, conversación, valoración y asistencia. */
export default function Detalle({ estado, hacer, usuario, amigos, evento: e, cerrar }) {
  const [codigo, setCodigo] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [texto, setTexto] = useState("");
  const yo = usuario.nombre;
  const club = CLUBES[e.club];
  const mia = e.inscritos.find((p) => p.nombre === yo);
  const enEspera = e.espera.includes(yo);
  const lleno = e.inscritos.length >= e.aforo;
  const pasado = e.fecha < HOY;
  const organiza = usuario.rol === "admin" || (usuario.rol === "presidencia" && usuario.club === e.club);
  const codigoEvento = e.id.toUpperCase() + "-SEA"; // en la demo, visible para quien organiza
  const vanAmigos = amigosQueVan(e, amigos);
  const asistentes = [...e.inscritos].sort((a, b) => amigos.includes(b.nombre) - amigos.includes(a.nombre));
  const historial = historialClub(estado.eventos, e.club, HOY);
  const media = valoracionMedia(e);
  const accion = (tipo, extra = {}) => hacer({ tipo, evento: e.id, persona: yo, ...extra });

  const checkIn = () => {
    if (codigo.trim().toUpperCase() !== codigoEvento) return setMensaje("Código incorrecto");
    accion("alternarAsistencia");
    setMensaje(`Asistencia registrada: +${PUNTOS.asistir} puntos`);
  };
  const comentar = (ev) => {
    ev.preventDefault();
    if (!texto.trim()) return;
    const ahora = new Date();
    accion("comentar", { texto: texto.trim(), hora: `${ahora.getHours()}:${String(ahora.getMinutes()).padStart(2, "0")}` });
    setTexto("");
  };

  return (
    <div className="fondo" onClick={cerrar}>
      <div className="ventana ancha" onClick={(ev) => ev.stopPropagation()} role="dialog" aria-label={e.titulo}
        style={{ "--club": club.color }}>
        <button className="cerrar" onClick={cerrar} aria-label="Cerrar">×</button>
        <span className="etiqueta">{club.nombre} · {club.universidad}</span>
        <h2>{e.titulo}</h2>
        {!e.real && <p className="leve">Evento de ejemplo para la demo.</p>}
        <p>{e.fecha.split("-").reverse().join("/")} · {e.inicio}–{e.fin} · {e.lugar}</p>
        <div className="chips">{e.temas.map((t) => <span key={t}>{t}</span>)}</div>

        {/* ---- Plazas e inscripción ---- */}
        <div className="barra"><i style={{ width: `${Math.min(100, (100 * e.inscritos.length) / e.aforo)}%` }} /></div>
        <p className="leve">{e.inscritos.length} de {e.aforo} plazas · {e.espera.length} en espera
          {pasado && ` · asistieron ${presentes(e)}`}</p>

        <div className="acciones">
          {!pasado && !mia && !enEspera && (
            <button className="pastilla" onClick={() => accion("apuntar")}>
              {lleno ? "Lista de espera" : `Me apunto · +${PUNTOS.inscribirse} pts`}
            </button>)}
          {!pasado && mia && !mia.asistio && <button className="texto" onClick={() => accion("cancelar")}>Cancelar inscripción</button>}
          {enEspera && <button className="texto" onClick={() => accion("salirEspera")}>Salir de la espera ({e.espera.indexOf(yo) + 1}.º)</button>}
          <a className="texto" href={enlaceGoogle(e)} target="_blank" rel="noopener">Añadir a Google Calendar</a>
          <button className="texto" onClick={() => descargar(`${e.id}.ics`, generarIcs([e], e.titulo))}>Descargar .ics</button>
        </div>

        {/* ---- Check-in del asistente ---- */}
        {mia && e.fecha === HOY && !organiza && (
          <div className="seccion">
            {mia.asistio ? <b>Tu asistencia está registrada.</b> : <div className="fila-form">
              <input value={codigo} onChange={(ev) => setCodigo(ev.target.value)} placeholder="Código del evento" />
              <button className="pastilla" onClick={checkIn}>Check-in · +{PUNTOS.asistir} pts</button>
            </div>}
            {!mia.asistio && <small className="leve">Pista para la demo: {codigoEvento}</small>}
            {mensaje && <small>{mensaje}</small>}
          </div>
        )}

        {/* ---- Valoración tras asistir ---- */}
        {mia?.asistio && e.fecha <= HOY && (
          <div className="seccion">
            <h4>Tu valoración {!e.valoraciones[yo] && <small className="leve">+{PUNTOS.valorar} pts</small>}</h4>
            <div className="estrellas">
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} className={n <= (e.valoraciones[yo] || 0) ? "on" : ""}
                  onClick={() => accion("valorar", { estrellas: n })} aria-label={`${n} estrellas`}>★</button>
              ))}
            </div>
          </div>
        )}

        {/* ---- Quién va ---- */}
        <div className="seccion">
          <h4>Quién va</h4>
          {vanAmigos.length > 0 && <p className="amigos-van"><Avatares nombres={vanAmigos} /> Van {vanAmigos.join(", ")}</p>}
          <div className="asistentes">
            {asistentes.map((p) => (
              <span key={p.nombre} className={amigos.includes(p.nombre) ? "amigo" : ""}>
                <Avatar nombre={p.nombre} /> {p.nombre}{p.asistio && " ✓"}
              </span>
            ))}
            {asistentes.length === 0 && <span className="leve">Nadie todavía. ¡Sé la primera persona!</span>}
          </div>
          {historial.eventos > 0 && (
            <p className="leve">
              Este club ha hecho {historial.eventos} {historial.eventos === 1 ? "evento" : "eventos"} con un {historial.porcentaje}% de asistencia
              {media && ` · este tiene ${media.toFixed(1)} ★`}.
            </p>
          )}
        </div>

        {/* ---- Conversación ---- */}
        <div className="seccion">
          <h4>Conversación</h4>
          {e.comentarios.map((c, i) => (
            <p key={i} className="comentario"><Avatar nombre={c.autor} /> <span><b>{c.autor}</b> <small className="leve">{c.hora}</small><br />{c.texto}</span></p>
          ))}
          {e.comentarios.length === 0 && <p className="leve">Sin mensajes. Pregunta lo que quieras.</p>}
          <form className="fila-form" onSubmit={comentar}>
            <input value={texto} onChange={(ev) => setTexto(ev.target.value)} placeholder="Escribe un mensaje" maxLength={280} />
            <button className="pastilla">Enviar</button>
          </form>
        </div>

        {/* ---- Control de asistencia de quien organiza ---- */}
        {organiza && (
          <div className="seccion">
            <h4>Control de asistencia {e.fecha > HOY && <small className="leve">(se activa el día del evento)</small>}</h4>
            {e.fecha === HOY && <p className="leve">Código para el check-in: <b>{codigoEvento}</b></p>}
            {e.inscritos.map((p) => (
              <label key={p.nombre} className="pasar-lista">
                <input type="checkbox" checked={p.asistio} disabled={e.fecha > HOY}
                  onChange={() => hacer({ tipo: "alternarAsistencia", evento: e.id, persona: p.nombre })} />
                {p.nombre}
              </label>
            ))}
            <p className="leve">Asistieron {presentes(e)} de {e.inscritos.length}</p>
          </div>
        )}
      </div>
    </div>
  );
}
