import { useState } from "react";
import { CLUBES, HOY } from "../datos.js";
import { MESES, deFecha, descargar, generarIcs, sumarDias } from "../logica.js";
import Lateral from "../componentes/Lateral.jsx";
import { VistaDia, VistaMes, VistaSemana } from "../componentes/Vistas.jsx";
import Asistente from "../componentes/Asistente.jsx";
import Suscripcion from "../componentes/Suscripcion.jsx";

const VISTAS = { dia: VistaDia, semana: VistaSemana, mes: VistaMes };
const NOMBRES = { dia: "Día", semana: "Semana", mes: "Mes" };
const PASO = { dia: 1, semana: 7 };

/** Pantalla principal: lateral, vista de día/semana/mes y asistente. */
export default function Calendario({ estado, hacer, usuario, quien, amigos, abrir }) {
  const [vista, setVista] = useState("semana");
  const [fecha, setFecha] = useState(HOY);
  const [filtro, setFiltro] = useState(Object.keys(CLUBES)); // clubes visibles
  const [suscribir, setSuscribir] = useState(false);

  const visibles = estado.eventos.filter((e) => filtro.includes(e.club));
  const mover = (n) => {
    if (vista === "mes") {
      const d = deFecha(fecha);
      d.setMonth(d.getMonth() + n, 1);
      setFecha(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`);
    } else setFecha(sumarDias(fecha, n * PASO[vista]));
  };
  const abrirDia = (f) => { setFecha(f); setVista("dia"); };
  const Vista = VISTAS[vista];
  const d = deFecha(fecha);
  const mes = MESES[d.getMonth()];

  return (
    <div className="app">
      <Lateral fecha={fecha} hoy={HOY} eventos={visibles} usuario={usuario}
        filtro={filtro} setFiltro={setFiltro} elegirDia={abrirDia} abrir={abrir} />

      <main className="centro">
        <header className="cabecera">
          <h1>{mes[0].toUpperCase() + mes.slice(1)} <span>{d.getFullYear()}</span></h1>
          <div className="controles">
            <div className="segmentos">
              {Object.keys(VISTAS).map((v) => (
                <button key={v} className={vista === v ? "activo" : ""} onClick={() => setVista(v)}>{NOMBRES[v]}</button>
              ))}
            </div>
            <button className="redondo" onClick={() => mover(-1)} aria-label="Anterior">‹</button>
            <button className="texto" onClick={() => setFecha(HOY)}>Hoy</button>
            <button className="redondo" onClick={() => mover(1)} aria-label="Siguiente">›</button>
            <button className="pastilla" onClick={() => setSuscribir(true)}>Suscribirse</button>
          </div>
        </header>
        <Vista fecha={fecha} hoy={HOY} eventos={visibles} usuario={usuario} amigos={amigos}
          abrir={abrir} elegirDia={abrirDia} />
      </main>

      <Asistente estado={estado} usuario={usuario} amigos={amigos} hoy={HOY} abrir={abrir}
        cambiarIntereses={(intereses) => hacer({ tipo: "intereses", usuario: quien, intereses })} />

      {suscribir && (
        <Suscripcion filtro={filtro} cerrar={() => setSuscribir(false)}
          descargarIcs={() => descargar("sea-clubes.ics", generarIcs(visibles, "SEA · Spanish Entrepreneurship Association"))} />
      )}
    </div>
  );
}
