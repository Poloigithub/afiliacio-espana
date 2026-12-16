/* Utilidades compartidas por todas las páginas */
(function () {
  const C = {};
  C.n = (v, d = 0) => (v == null || isNaN(v) ? "—" : Number(v).toLocaleString("es-ES", { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: "always" }));
  C.pct = (v, d = 1) => (v == null ? "—" : C.n(v, d) + " %");
  C.mill = (v, d = 2) => (v == null ? "—" : C.n(v / 1e6, d) + " M");
  C.signo = (v, d = 1) => (v == null ? "—" : (v > 0 ? "+" : "") + C.n(v, d) + " %");
  C.colorNivel = (k) => getComputedStyle(document.documentElement).getPropertyValue("--nivel-" + (k === "Est." ? "Est" : k)).trim();
  C.badge = (k) => `<span class="nivel nivel-${k === "Est." ? "Est" : k}" title="${(D.escala.niveles[k] || "Estimación propia")}">${k}</span>`;
  C.unidadTxt = { afiliados: "afiliados", delegados: "delegados", votos: "votos", declaraciones: "declaraciones", "% asalariados": "% de asalariados" };
  C.valor = (c) => (c.unidad === "% asalariados" ? C.n(c.valor, 1) + " %" : C.n(c.valor));
  C.desglose = (c) => `origen ${c.p_origen} + precisión ${c.p_precision} + medida ${c.p_medida} + año ${c.p_vigencia} ${c.p_contraste >= 0 ? "+" : "−"} contraste ${Math.abs(c.p_contraste)}`;

  // tablas ordenables: <table class="datos ordenable"> con data-v en las celdas numéricas
  C.ordenable = (tabla) => {
    tabla.querySelectorAll("th").forEach((th, i) => {
      th.addEventListener("click", () => {
        const asc = th.getAttribute("aria-sort") !== "ascending";
        tabla.querySelectorAll("th").forEach((t) => t.removeAttribute("aria-sort"));
        th.setAttribute("aria-sort", asc ? "ascending" : "descending");
        const cuerpo = tabla.tBodies[0];
        const filas = [...cuerpo.rows];
        const val = (r) => { const c = r.cells[i]; const v = c.dataset.v ?? c.textContent.trim(); return isNaN(parseFloat(v)) || c.dataset.v == null ? v.toLowerCase() : parseFloat(v); };
        filas.sort((a, b) => { const x = val(a), y = val(b); return (x > y ? 1 : x < y ? -1 : 0) * (asc ? 1 : -1); });
        filas.forEach((r) => cuerpo.appendChild(r));
      });
    });
  };

  // menú de páginas
  const PAG = [["index.html", "Resumen"], ["evolucion.html", "Evolución"], ["comunidades.html", "Comunidades"],
    ["fuentes.html", "Fuentes y calidad"], ["metodologia.html", "Metodología"]];
  const actual = location.pathname.split("/").pop() || "index.html";
  const nav = document.createElement("nav");
  nav.className = "paginas";
  nav.innerHTML = `<a class="marca" href="index.html">Afiliación sindical en España</a>` +
    PAG.map(([h, t]) => `<a href="${h}"${h === actual ? ' aria-current="page"' : ""}>${t}</a>`).join("");
  document.body.prepend(nav);

  // autoría y redes, al pie de todas las páginas
  const pie = document.querySelector("footer");
  if (pie && !pie.querySelector(".autor")) {
    const a = document.createElement("div");
    a.className = "autor";
    a.innerHTML = `Elaborado por <b>@poloi</b> (<a href="https://x.com/polo__i">X / Twitter</a> · ` +
      `<a href="https://bsky.app/profile/poloi.eurosky.social">Bluesky</a> · <a href="https://poloi.substack.com/">Substack</a>) · ` +
      `<a href="index.html#aportar">Aportar datos</a> · <a href="cambios.html">Cambios</a> · ` +
      `<a href="https://github.com/Poloigithub/afiliacio-espana">código de la web</a>`;
    pie.prepend(a);
  }
  window.C = C;
})();

// Al entrar con un ancla (#seccion), volver a situarla cuando ya están pintadas las tablas y los gráficos:
// el contenido que se genera después la desplaza y el navegador se queda en otro sitio.
window.addEventListener("load", () => {
  const id = decodeURIComponent(location.hash.slice(1));
  const t = id && document.getElementById(id);
  if (t && !/^c\d+$/.test(id)) setTimeout(() => t.scrollIntoView({ behavior: "instant" }), 60);
});

// El menú de secciones se pega justo debajo del de páginas, mida lo que mida este (fuentes, zoom, móvil).
function pegarMenus() {
  const p = document.querySelector("nav.paginas"), i = document.querySelector("nav.indice");
  if (p && i) i.style.top = p.getBoundingClientRect().height + "px";
}
window.addEventListener("load", pegarMenus);
window.addEventListener("resize", pegarMenus);
