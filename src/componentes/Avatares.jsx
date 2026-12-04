import { CLUBES, PERSONAS } from "../datos.js";

const iniciales = (nombre) => nombre.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();
const colorDe = (nombre) => CLUBES[PERSONAS[nombre]]?.color || "#6b7a90";

/** Círculo con las iniciales, del color de la universidad de la persona. */
export function Avatar({ nombre, grande }) {
  return (
    <span className={"avatar" + (grande ? " grande" : "")} style={{ background: colorDe(nombre) }} title={nombre}>
      {iniciales(nombre)}
    </span>
  );
}

/** Fila de avatares solapados, con "+N" si hay más. */
export default function Avatares({ nombres, maximo = 4 }) {
  if (!nombres.length) return null;
  return (
    <span className="avatares">
      {nombres.slice(0, maximo).map((n) => <Avatar key={n} nombre={n} />)}
      {nombres.length > maximo && <span className="avatar mas">+{nombres.length - maximo}</span>}
    </span>
  );
}
