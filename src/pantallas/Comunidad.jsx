import { CLUBES, HOY, PERSONAS } from "../datos.js";
import { ranking, puntuar } from "../funciones/gamificacion.js";
import { proximoDe, quizasConozcas } from "../funciones/social.js";
import { Avatar } from "../componentes/Avatares.jsx";

/** Red social y gamificación: perfil, amigos, solicitudes y clasificación. */
export default function Comunidad({ estado, hacer, usuario, amigos, abrir }) {
  const yo = usuario.nombre;
  const perfil = puntuar(yo, estado);
  const clasificacion = ranking(estado);
  const recibidas = estado.solicitudes.filter((s) => s.para === yo);
  const enviadas = estado.solicitudes.filter((s) => s.de === yo).map((s) => s.para);
  const sugeridos = quizasConozcas(estado, yo);
  const misPremios = estado.premios.filter((p) => p.persona === yo);
  const avance = perfil.siguiente
    ? Math.round((100 * (perfil.puntos - perfil.nivel.desde)) / (perfil.siguiente.desde - perfil.nivel.desde))
    : 100;
  const universidad = (n) => CLUBES[PERSONAS[n]]?.universidad || "SEA";

  return (
    <div className="pagina">
      <section className="rejilla">
        {/* ---- Perfil y gamificación ---- */}
        <div className="bloque oscuro perfil">
          <div className="fila-perfil">
            <Avatar nombre={yo} grande />
            <div><h2>{yo}</h2><small>{universidad(yo)} · {perfil.nivel.nombre}</small></div>
            <div className="total"><b>{perfil.puntos}</b><small>puntos</small></div>
          </div>
          <div className="barra clara"><i style={{ width: `${avance}%` }} /></div>
          <small>{perfil.siguiente ? `${perfil.siguiente.desde - perfil.puntos} puntos para ${perfil.siguiente.nombre}` : "Nivel máximo"}</small>
          <ul className="desglose">
            {perfil.desglose.map(([concepto, p]) => <li key={concepto}><span>{concepto}</span><b>{p}</b></li>)}
          </ul>
          {misPremios.map((p, i) => <p key={i} className="premio">🏆 {p.premio}: {p.motivo}</p>)}
        </div>

        <div className="bloque">
          <h4>Insignias</h4>
          <div className="insignias-lista">
            {perfil.insignias.map((i) => (
              <div key={i.id} className={"insignia" + (i.conseguida ? " conseguida" : "")}>
                <b>{i.nombre}</b><small>{i.descripcion}</small>
              </div>
            ))}
          </div>
        </div>

        {/* ---- Red social ---- */}
        <div className="bloque">
          <h4>Mis amigos ({amigos.length})</h4>
          {amigos.length === 0 && <p className="vacio">Aún no tienes amigos en SEA.</p>}
          {amigos.map((a) => {
            const prox = proximoDe(estado.eventos, a, HOY);
            return (
              <div key={a} className="persona">
                <Avatar nombre={a} />
                <span><b>{a}</b><small>{universidad(a)}</small></span>
                {prox
                  ? <button className="texto" onClick={() => abrir(prox.id)}>Va a {prox.titulo} ›</button>
                  : <small className="leve">Sin planes</small>}
              </div>
            );
          })}
        </div>

        <div className="bloque">
          <h4>Solicitudes</h4>
          {recibidas.length === 0 && <p className="vacio">No tienes solicitudes pendientes.</p>}
          {recibidas.map((s) => (
            <div key={s.de} className="persona">
              <Avatar nombre={s.de} />
              <span><b>{s.de}</b><small>{universidad(s.de)}</small></span>
              <button className="pastilla" onClick={() => hacer({ tipo: "aceptarAmistad", de: s.de, para: yo })}>Aceptar</button>
              <button className="texto" onClick={() => hacer({ tipo: "rechazarAmistad", de: s.de, para: yo })}>Ignorar</button>
            </div>
          ))}
          <h4 className="separado">Quizás conozcas</h4>
          {sugeridos.length === 0 && enviadas.length === 0 && <p className="vacio">Ve a eventos para conocer gente.</p>}
          {sugeridos.map((s) => (
            <div key={s.nombre} className="persona">
              <Avatar nombre={s.nombre} />
              <span><b>{s.nombre}</b><small>Coincidisteis en {s.eventos} {s.eventos === 1 ? "evento" : "eventos"}</small></span>
              <button className="texto" onClick={() => hacer({ tipo: "pedirAmistad", de: yo, para: s.nombre })}>Añadir</button>
            </div>
          ))}
          {enviadas.map((n) => <p key={n} className="leve">Solicitud enviada a {n}</p>)}
        </div>
      </section>

      {/* ---- Clasificación ---- */}
      <section className="bloque">
        <h4>Clasificación SEA</h4>
        <table className="tabla">
          <thead><tr><th>#</th><th>Participante</th><th>Nivel</th><th>Asistencias</th><th>Universidades</th><th className="num">Puntos</th></tr></thead>
          <tbody>
            {clasificacion.slice(0, 10).map((p, i) => (
              <tr key={p.persona} className={p.persona === yo ? "yo" : amigos.includes(p.persona) ? "amigo" : ""}>
                <td>{i + 1}</td>
                <td><Avatar nombre={p.persona} /> {p.persona}{amigos.includes(p.persona) && <small className="leve"> · amigo</small>}</td>
                <td>{p.nivel.nombre}</td>
                <td>{p.resumen.asistencias}</td>
                <td>{p.resumen.universidades}</td>
                <td className="num"><b>{p.puntos}</b></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
