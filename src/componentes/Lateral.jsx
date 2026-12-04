import { CLUBES } from "../datos.js";
import { DIAS, casillasMes, delDia } from "../logica.js";

/** Columna izquierda: minicalendario, filtro de clubes y mis inscripciones. */
export default function Lateral({ fecha, hoy, eventos, usuario, filtro, setFiltro, elegirDia, abrir }) {
  const mes = fecha.slice(0, 7);
  const mios = eventos
    .filter((e) => e.fecha >= hoy && e.inscritos.some((p) => p.nombre === usuario.nombre))
    .sort((a, b) => (a.fecha + a.inicio).localeCompare(b.fecha + b.inicio));
  const alternar = (c) =>
    setFiltro(filtro.includes(c) ? filtro.filter((x) => x !== c) : [...filtro, c]);

  return (
    <aside className="lateral">
      <div className="mini">
        {DIAS.map((d) => <b key={d}>{d}</b>)}
        {casillasMes(fecha).map((f) => {
          const clubes = [...new Set(delDia(eventos, f).map((e) => e.club))];
          return (
            <button key={f} onClick={() => elegirDia(f)}
              className={[f.slice(0, 7) !== mes && "fuera", f === hoy && "hoy", f === fecha && "elegido"].filter(Boolean).join(" ")}>
              {Number(f.slice(8))}
              <i>{clubes.slice(0, 3).map((c) => <em key={c} style={{ background: CLUBES[c].color }} />)}</i>
            </button>
          );
        })}
      </div>

      <h3>Clubes</h3>
      {Object.entries(CLUBES).map(([id, c]) => (
        <label key={id} className="club">
          <input type="checkbox" checked={filtro.includes(id)} onChange={() => alternar(id)} />
          <em style={{ background: CLUBES[id].color }} />
          <span>{c.nombre}</span><small>{c.universidad}</small>
        </label>
      ))}

      <h3>Mis inscripciones</h3>
      {mios.length === 0 && <p className="vacio">Aún no te has apuntado a nada.</p>}
      {mios.slice(0, 5).map((e) => (
        <button key={e.id} className="fila" onClick={() => abrir(e.id)}>
          <em style={{ background: CLUBES[e.club].color }} />
          <span>{e.titulo}</span><small>{e.fecha.slice(8)}/{e.fecha.slice(5, 7)}</small>
        </button>
      ))}
    </aside>
  );
}
