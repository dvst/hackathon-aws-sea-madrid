import { CLUBES } from "../datos.js";
import Avatares from "./Avatares.jsx";
import { DIAS, casillasMes, choques, delDia, diaSemana, lunes, sumarDias } from "../logica.js";

/** Tarjeta de un evento, igual en las vistas de día y semana. */
function Tarjeta({ e, usuario, amigos, abrir, chocan, compacta }) {
  const club = CLUBES[e.club];
  const apuntada = e.inscritos.some((p) => p.nombre === usuario.nombre);
  const lleno = e.inscritos.length >= e.aforo;
  const vanAmigos = e.inscritos.map((p) => p.nombre).filter((n) => amigos.includes(n));
  return (
    <button className={"tarjeta" + (compacta ? " compacta" : "")} onClick={() => abrir(e.id)}
      style={{ "--club": club.color }}>
      <div className="hora">{e.inicio}<small>–{e.fin}</small></div>
      <div className="cuerpo">
        <span className="etiqueta">{club.nombre}</span>
        <strong>{e.titulo}</strong>
        {!compacta && <small>{e.lugar}</small>}
        <div className="insignias">
          {apuntada && <span className="ok">Apuntada</span>}
          {lleno && <span>Completo</span>}
          {chocan && <span className="aviso">Coincide</span>}
          {!compacta && <span>{e.inscritos.length}/{e.aforo}</span>}
        </div>
        {vanAmigos.length > 0 && (
          <small className="van-amigos"><Avatares nombres={vanAmigos} maximo={3} /> {vanAmigos.length === 1 ? "va tu amigo" : "van tus amigos"}</small>
        )}
      </div>
    </button>
  );
}

const idsChocan = (eventos) => new Set(choques(eventos).flat().map((e) => e.id));

/** Vista diaria: número grande a la izquierda y la agenda del día. */
export function VistaDia({ fecha, hoy, eventos, usuario, amigos, abrir }) {
  const del = delDia(eventos, fecha);
  const chocan = idsChocan(del);
  const ahora = fecha === hoy;
  return (
    <section className="dia">
      <div className="numero">{fecha.slice(8)}<sup>{DIAS[diaSemana(fecha)]}</sup></div>
      <div className="agenda">
        {del.length === 0 && <div className="nada">No hay eventos este día</div>}
        {del.map((e) => (
          <div key={e.id}>
            {ahora && e.inicio <= "12:00" && e.fin > "12:00" && <div className="linea-ahora" />}
            <Tarjeta e={e} usuario={usuario} amigos={amigos} abrir={abrir} chocan={chocan.has(e.id)} />
          </div>
        ))}
      </div>
    </section>
  );
}

/** Vista semanal: siete filas al estilo del diseño, con número grande por día. */
export function VistaSemana({ fecha, hoy, eventos, usuario, amigos, abrir, elegirDia }) {
  const dias = Array.from({ length: 7 }, (_, i) => sumarDias(lunes(fecha), i));
  return (
    <section className="semana">
      {dias.map((f) => {
        const del = delDia(eventos, f);
        const chocan = idsChocan(del);
        return (
          <div key={f} className={"fila-dia" + (f === hoy ? " es-hoy" : "")}>
            <button className="numero" onClick={() => elegirDia(f)}>
              {f.slice(8)}<sup>{DIAS[diaSemana(f)]}</sup>
            </button>
            <div className="tarjetas">
              {del.length === 0 && <div className="nada">Sin eventos</div>}
              {del.map((e) => (
                <Tarjeta key={e.id} e={e} usuario={usuario} amigos={amigos} abrir={abrir} chocan={chocan.has(e.id)} compacta />
              ))}
            </div>
          </div>
        );
      })}
    </section>
  );
}

/** Vista mensual: cuadrícula con el título de cada evento. */
export function VistaMes({ fecha, hoy, eventos, abrir, elegirDia }) {
  const mes = fecha.slice(0, 7);
  return (
    <section className="mes">
      {DIAS.map((d) => <b key={d}>{d}</b>)}
      {casillasMes(fecha).map((f) => (
        <div key={f} className={"celda" + (f.slice(0, 7) !== mes ? " fuera" : "") + (f === hoy ? " es-hoy" : "")}>
          <button className="n" onClick={() => elegirDia(f)}>{Number(f.slice(8))}</button>
          {delDia(eventos, f).slice(0, 3).map((e) => (
            <button key={e.id} className="mini-ev" style={{ "--club": CLUBES[e.club].color }} onClick={() => abrir(e.id)}>
              {e.inicio} {e.titulo}
            </button>
          ))}
          {delDia(eventos, f).length > 3 && <small>+{delDia(eventos, f).length - 3} más</small>}
        </div>
      ))}
    </section>
  );
}
