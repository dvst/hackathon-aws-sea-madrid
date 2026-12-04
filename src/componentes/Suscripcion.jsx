import { CLUBES } from "../datos.js";

/** Explica cómo suscribirse. La URL pública existirá cuando haya backend. */
export default function Suscripcion({ filtro, cerrar, descargarIcs }) {
  const url = `https://sea.example/calendario.ics?clubes=${filtro.join(",")}`;
  return (
    <div className="fondo" onClick={cerrar}>
      <div className="ventana" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Suscribirse">
        <button className="cerrar" onClick={cerrar} aria-label="Cerrar">×</button>
        <h2>Suscríbete al calendario</h2>
        <p>Incluye: {filtro.map((c) => CLUBES[c].universidad).join(", ") || "ningún club"}.</p>
        <ol>
          <li>En Google Calendar, abre <b>Otros calendarios → Desde URL</b>.</li>
          <li>Pega esta dirección:</li>
        </ol>
        <input readOnly value={url} onFocus={(e) => e.target.select()} />
        <p className="leve">Dirección de ejemplo: funcionará cuando el calendario esté publicado.
          Google la actualiza cada pocas horas.</p>
        <div className="acciones">
          <button className="pastilla" onClick={descargarIcs}>Descargar .ics ahora</button>
        </div>
      </div>
    </div>
  );
}
