import { useState } from "react";
import { CLUBES, HOY, TEMAS } from "../datos.js";
import { choques } from "../logica.js";
import { PREMIOS, ranking } from "../funciones/gamificacion.js";
import { resumenEventos, tasaAsistencia } from "../funciones/meetup.js";
import { Avatar } from "../componentes/Avatares.jsx";

/**
 * Pantalla de administración. El admin de SEA ve todos los clubes;
 * una presidencia ve solo el suyo.
 */
export default function Admin({ estado, hacer, usuario, abrir }) {
  const esAdmin = usuario.rol === "admin";
  const eventos = estado.eventos.filter((e) => esAdmin || e.club === usuario.club);
  const celebrados = eventos.filter((e) => e.fecha < HOY); // hoy aún se está pasando lista
  const total = tasaAsistencia(celebrados);
  const futuros = eventos.filter((e) => e.fecha > HOY);
  const filas = resumenEventos(eventos, HOY);
  const coinciden = choques(estado.eventos.filter((e) => e.fecha >= HOY));
  const porClub = Object.entries(CLUBES)
    .filter(([id]) => esAdmin || id === usuario.club)
    .map(([id, c]) => ({ id, ...c, ...tasaAsistencia(estado.eventos.filter((e) => e.club === id && e.fecha < HOY)) }));

  return (
    <div className="pagina">
      <header className="cabecera-pagina">
        <div>
          <h1>Administración</h1>
          <p className="leve">{esAdmin ? "Todos los clubes de SEA" : CLUBES[usuario.club].nombre} · datos hasta el {HOY.split("-").reverse().join("/")}</p>
        </div>
      </header>

      <section className="kpis">
        <div className="bloque"><b>{eventos.length}</b><small>eventos ({futuros.length} próximos)</small></div>
        <div className="bloque"><b>{total.inscritos}</b><small>inscripciones en eventos ya celebrados</small></div>
        <div className="bloque"><b>{total.porcentaje}%</b><small>asistencia ({total.asistieron} personas)</small></div>
        <div className="bloque"><b>{total.inscritos - total.asistieron}</b><small>no se presentaron</small></div>
      </section>

      <section className="rejilla">
        <div className="bloque">
          <h4>Asistencia por universidad</h4>
          {porClub.map((c) => (
            <div key={c.id} className="barra-fila">
              <span>{c.universidad}</span>
              <div className="barra"><i style={{ width: `${c.porcentaje}%`, background: c.color }} /></div>
              <b>{c.inscritos ? `${c.porcentaje}%` : "—"}</b>
            </div>
          ))}
        </div>
        <Premiar estado={estado} hacer={hacer} />
      </section>

      <section className="bloque">
        <h4>Eventos</h4>
        <div className="scroll">
          <table className="tabla">
            <thead><tr><th>Fecha</th><th>Evento</th><th>Club</th><th className="num">Inscritos</th><th className="num">Ocupación</th>
              <th className="num">Asistieron</th><th className="num">Espera</th><th className="num">Valoración</th></tr></thead>
            <tbody>
              {filas.map((f) => (
                <tr key={f.evento.id} onClick={() => abrir(f.evento.id)} className="clicable">
                  <td>{f.evento.fecha.slice(8)}/{f.evento.fecha.slice(5, 7)}</td>
                  <td><b>{f.evento.titulo}</b></td>
                  <td>{CLUBES[f.evento.club].universidad}</td>
                  <td className="num">{f.inscritos}/{f.evento.aforo}</td>
                  <td className="num">{f.ocupacion}%</td>
                  <td className="num">{f.evento.fecha === HOY ? `${f.asistieron} hoy` : f.celebrado ? `${f.asistieron} (${f.inscritos ? Math.round((100 * f.asistieron) / f.inscritos) : 0}%)` : "—"}</td>
                  <td className="num">{f.espera}</td>
                  <td className="num">{f.valoracion ? `${f.valoracion.toFixed(1)} ★` : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rejilla">
        <CrearEvento usuario={usuario} hacer={hacer} total={estado.eventos.length} />
        <div className="bloque">
          <h4>Coincidencias de horario</h4>
          {coinciden.length === 0 && <p className="vacio">Ninguna.</p>}
          {coinciden.map(([a, b]) => (
            <p key={a.id + b.id} className="choque">
              {a.fecha.slice(8)}/{a.fecha.slice(5, 7)}: <b>{a.titulo}</b> ({CLUBES[a.club].universidad}) y <b>{b.titulo}</b> ({CLUBES[b.club].universidad})
            </p>
          ))}
        </div>
      </section>
    </div>
  );
}

/** Clasificación con botón para otorgar premios a los más activos. */
function Premiar({ estado, hacer }) {
  const [premio, setPremio] = useState(PREMIOS[0]);
  const top = ranking(estado).slice(0, 5);
  return (
    <div className="bloque">
      <h4>Participantes más activos</h4>
      <label className="leve">Premio: <select value={premio} onChange={(e) => setPremio(e.target.value)}>
        {PREMIOS.map((p) => <option key={p}>{p}</option>)}
      </select></label>
      {top.map((p, i) => {
        const premiado = estado.premios.some((x) => x.persona === p.persona && x.premio === premio);
        return (
          <div key={p.persona} className="persona">
            <span className="puesto">{i + 1}</span>
            <Avatar nombre={p.persona} />
            <span><b>{p.persona}</b><small>{p.puntos} pts · {p.resumen.asistencias} asistencias</small></span>
            <button className={premiado ? "texto" : "pastilla"} disabled={premiado}
              onClick={() => hacer({ tipo: "premiar", persona: p.persona, premio, motivo: `puesto ${i + 1} con ${p.puntos} puntos` })}>
              {premiado ? "Premiado" : "Premiar"}
            </button>
          </div>
        );
      })}
    </div>
  );
}

/** Formulario mínimo para crear un evento. */
function CrearEvento({ usuario, hacer, total }) {
  const vacio = { titulo: "", fecha: HOY, inicio: "18:00", fin: "19:30", lugar: "", aforo: 40, club: usuario.club || "uc3m", temas: [] };
  const [f, setF] = useState(vacio);
  const [hecho, setHecho] = useState("");
  const campo = (k) => ({ value: f[k], onChange: (e) => setF({ ...f, [k]: e.target.value }) });
  const enviar = (e) => {
    e.preventDefault();
    hacer({ tipo: "crearEvento", evento: {
      ...f, id: `n${total + 1}`, aforo: Number(f.aforo), inscritos: [], espera: [], comentarios: [], valoraciones: {},
    } });
    setHecho(`Creado: ${f.titulo}. Ya aparece en el calendario.`);
    setF(vacio);
  };
  return (
    <form className="bloque formulario" onSubmit={enviar}>
      <h4>Crear evento</h4>
      <input required placeholder="Título" {...campo("titulo")} />
      <div className="fila-form">
        <input type="date" required {...campo("fecha")} />
        <input type="time" required {...campo("inicio")} />
        <input type="time" required {...campo("fin")} />
      </div>
      <div className="fila-form">
        <input required placeholder="Lugar" {...campo("lugar")} />
        <input type="number" min="1" required {...campo("aforo")} aria-label="Aforo" />
      </div>
      {usuario.rol === "admin" && (
        <select {...campo("club")}>{Object.entries(CLUBES).map(([id, c]) => <option key={id} value={id}>{c.nombre}</option>)}</select>
      )}
      <div className="chips">
        {TEMAS.map((t) => (
          <button type="button" key={t} className={f.temas.includes(t) ? "on" : ""}
            onClick={() => setF({ ...f, temas: f.temas.includes(t) ? f.temas.filter((x) => x !== t) : [...f.temas, t] })}>{t}</button>
        ))}
      </div>
      <button className="pastilla">Crear evento</button>
      {hecho && <small>{hecho}</small>}
    </form>
  );
}
