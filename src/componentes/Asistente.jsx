import { CLUBES, TEMAS } from "../datos.js";
import { choques, sugerir } from "../logica.js";
import { puntuar } from "../funciones/gamificacion.js";

/** Panel derecho del calendario: puntos, sugerencias, intereses y coincidencias. */
export default function Asistente({ estado, usuario, amigos, hoy, abrir, cambiarIntereses }) {
  const sugerencias = sugerir(estado.eventos, usuario, hoy, amigos);
  const coinciden = choques(estado.eventos.filter((e) => e.fecha >= hoy));
  const perfil = puntuar(usuario.nombre, estado);
  const alternar = (t) => cambiarIntereses(
    usuario.intereses.includes(t) ? usuario.intereses.filter((x) => x !== t) : [...usuario.intereses, t]);

  return (
    <aside className="asistente">
      <h2>Asistente</h2>

      {usuario.rol === "estudiante" && (
        <a className="bloque oscuro puntos-mini" href="#comunidad">
          <b>{perfil.puntos}</b>
          <span>puntos · {perfil.nivel.nombre}<small>Ver perfil, insignias y ranking ›</small></span>
        </a>
      )}

      <div className="bloque">
        <h4>Sugeridos para ti</h4>
        {sugerencias.length === 0 && <p className="vacio">Elige temas o haz amigos para recibir sugerencias.</p>}
        {sugerencias.map(({ evento: e, motivo, puntos }) => (
          <button key={e.id} className="sugerencia" onClick={() => abrir(e.id)} style={{ "--club": CLUBES[e.club].color }}>
            <strong>{e.titulo}</strong>
            <small>{e.fecha.slice(8)}/{e.fecha.slice(5, 7)} · {e.inicio} · {CLUBES[e.club].universidad}</small>
            <span>{motivo} <b>{puntos} pts</b></span>
          </button>
        ))}
      </div>

      <div className="bloque">
        <h4>Mis intereses</h4>
        <div className="chips">
          {TEMAS.map((t) => (
            <button key={t} className={usuario.intereses.includes(t) ? "on" : ""} onClick={() => alternar(t)}>{t}</button>
          ))}
        </div>
      </div>

      <div className="bloque">
        <h4>Coincidencias entre clubes</h4>
        {coinciden.length === 0 && <p className="vacio">Ninguna.</p>}
        {coinciden.map(([a, b]) => (
          <p key={a.id + b.id} className="choque">
            {a.fecha.slice(8)}/{a.fecha.slice(5, 7)}: <b>{a.titulo}</b> y <b>{b.titulo}</b> se solapan
          </p>
        ))}
      </div>
    </aside>
  );
}
