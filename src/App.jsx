import { useEffect, useReducer, useState } from "react";
import { estadoInicial, reducir } from "./estado.js";
import { amigosDe } from "./funciones/social.js";
import Calendario from "./pantallas/Calendario.jsx";
import Comunidad from "./pantallas/Comunidad.jsx";
import Admin from "./pantallas/Admin.jsx";
import Detalle from "./componentes/Detalle.jsx";

// Pantallas de la demo. Se eligen con el hash de la URL: #comunidad, #admin.
const PANTALLAS = {
  calendario: { titulo: "Calendario", componente: Calendario },
  comunidad: { titulo: "Comunidad", componente: Comunidad },
  admin: { titulo: "Administración", componente: Admin, roles: ["admin", "presidencia"] },
};

const leerHash = () => (PANTALLAS[location.hash.slice(1)] ? location.hash.slice(1) : "calendario");

export default function App() {
  const [estado, hacer] = useReducer(reducir, estadoInicial);
  const [quien, setQuien] = useState("ana");
  const [pantalla, setPantalla] = useState(leerHash);
  const [abierto, setAbierto] = useState(null); // id del evento abierto en detalle

  useEffect(() => {
    const alCambiar = () => setPantalla(leerHash());
    window.addEventListener("hashchange", alCambiar);
    return () => window.removeEventListener("hashchange", alCambiar);
  }, []);

  const usuario = estado.usuarios[quien];
  const amigos = amigosDe(estado.amistades, usuario.nombre);
  const permitidas = Object.entries(PANTALLAS).filter(([, p]) => !p.roles || p.roles.includes(usuario.rol));
  const actual = permitidas.some(([id]) => id === pantalla) ? pantalla : "calendario";
  const Pantalla = PANTALLAS[actual].componente;
  const pendientes = estado.solicitudes.filter((s) => s.para === usuario.nombre).length;

  // Lo que reciben todas las pantallas.
  const comun = { estado, hacer, usuario, quien, amigos, abrir: setAbierto };

  return (
    <div className="marco">
      <nav className="barra-superior">
        <span className="marca"><span className="logo">SEA</span> Clubes de Madrid</span>
        <div className="pestanas">
          {permitidas.map(([id, p]) => (
            <a key={id} href={"#" + id} className={actual === id ? "activo" : ""}>
              {p.titulo}{id === "comunidad" && pendientes > 0 && <b className="globo">{pendientes}</b>}
            </a>
          ))}
        </div>
        <label className="ver-como">
          Ver como
          <select value={quien} onChange={(e) => setQuien(e.target.value)}>
            {Object.entries(estado.usuarios).map(([id, u]) => <option key={id} value={id}>{u.nombre} · {u.rol}</option>)}
          </select>
        </label>
      </nav>

      <Pantalla {...comun} />

      {abierto && <Detalle {...comun} evento={estado.eventos.find((e) => e.id === abierto)} cerrar={() => setAbierto(null)} />}
    </div>
  );
}
