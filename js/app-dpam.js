// ============================================================
// APP DPAM — Novedades DPAM — render de pestañas y paneles
// ============================================================
// Primer boceto, en paralelo a js/app.js (DPSN), sin tocarlo.
// Por ahora es de solo lectura: muestra la estructura y los datos
// de ejemplo para poder revisar diseño y agrupación de contenido.
// La edición/alta y el guardado en vivo en Firestore se suman en
// una vuelta siguiente, una vez validado esto con la gente de DPAM.

const DAM = DATOS_EJEMPLO_DPAM; // alias corto

function escDpam(html) {
  const d = document.createElement('div');
  d.textContent = html ?? '';
  return d.innerHTML.replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

// ---------- Inicio ----------
function renderInicioDpam() {
  const p = DAM.parte;
  const totalLicencias = DAM.categoriasLicencia.reduce((n, c) => n + (DAM.licencias[c.clave] || []).length, 0);
  const totalComisiones = DAM.comisiones.length;
  const totalUnidades = DAM.unidadesDependientes.length;
  const totalNovedades = DAM.novedadesAmbientales.length;

  let html = `
    <div class="tarjeta">
      <h2>Parte del ${escDpam(p.fecha)} <span class="contador">${escDpam(p.turno)}</span></h2>
      <div style="display:flex; gap:28px; flex-wrap:wrap; margin-top:10px;">
        <div><strong>Oficial de Guardia Saliente:</strong> ${escDpam(p.guardiaSaliente)}</div>
        <div><strong>Oficial de Guardia Entrante:</strong> ${escDpam(p.guardiaEntrante)}</div>
      </div>
    </div>

    <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(160px,1fr)); gap:14px; margin-bottom:18px;">
      <div class="stat acc-1"><div class="stat-num">${totalNovedades}</div><div class="stat-label">Novedades ambientales</div></div>
      <div class="stat acc-1"><div class="stat-num">${totalUnidades}</div><div class="stat-label">Unidades dependientes</div></div>
      <div class="stat acc-1"><div class="stat-num">${totalLicencias}</div><div class="stat-label">Personal en licencia</div></div>
      <div class="stat acc-1"><div class="stat-num">${totalComisiones}</div><div class="stat-label">Personal en comisión</div></div>
    </div>

    <div class="tarjeta">
      <h2>Agenda prevista para el día</h2>
      ${DAM.agendaDelDia.map(a => `
        <div style="padding:8px 0; border-bottom:1px solid var(--gris-100);">
          <span class="tag" style="background:#e7f8f3; color:var(--acento);">${escDpam(a.tipo)}</span>
          <div style="margin-top:4px; font-size:13px;">${escDpam(a.texto)}</div>
        </div>
      `).join('')}
    </div>
  `;
  return html;
}

// ---------- Novedades ambientales ----------
function renderNovedadesAmbientalesDpam() {
  if (!DAM.novedadesAmbientales.length) return '<div class="placeholder-panel">No hay novedades ambientales cargadas.</div>';
  return DAM.novedadesAmbientales.map(n => `
    <div class="tarjeta">
      <h2>${escDpam(n.titulo)} <span class="contador">${escDpam(n.origen)}</span></h2>
      <div style="font-size:12px; color:var(--gris-500); margin-bottom:8px;">${escDpam(n.referencia)}</div>
      <div style="font-size:13.5px; line-height:1.55;">${escDpam(n.texto)}</div>
    </div>
  `).join('');
}

// ---------- Unidades Dependientes ----------
function renderUnidadesDependientesDpam() {
  const lista = DAM.unidadesDependientes;
  let html = `<div class="tarjeta"><h2>Unidades Dependientes DPAM <span class="contador">${lista.length}</span></h2>`;
  if (!lista.length) {
    html += '<div class="placeholder-panel">No hay unidades cargadas.</div>';
  } else {
    html += `<table class="tabla-datos"><thead><tr><th>Unidad</th><th>Tipo</th><th>Condición</th><th>Situación</th></tr></thead><tbody>`;
    lista.forEach(u => {
      html += `<tr><td style="text-align:left;">${escDpam(u.unidad)}</td><td>${escDpam(u.tipo)}</td><td>${escDpam(u.condicion)}</td><td style="text-align:left;">${escDpam(u.estado)}</td></tr>`;
    });
    html += `</tbody></table>`;
  }
  html += `</div>`;
  return html;
}

// ---------- Licencias (con Home Office como categoría más) ----------
function renderLicenciasDpam() {
  const categorias = DAM.categoriasLicencia;
  const conDatos = categorias.filter(c => (DAM.licencias[c.clave] || []).length);
  let html = '';
  if (!conDatos.length) return '<div class="placeholder-panel">No hay licencias cargadas.</div>';
  conDatos.forEach(c => {
    const lista = DAM.licencias[c.clave] || [];
    const conDiagnostico = !!c.diagnostico;
    html += `<div class="tarjeta"><h2>${escDpam(c.etiqueta)} <span class="contador">${lista.length}</span></h2>`;
    html += `<table class="tabla-datos"><thead><tr><th>Jerarquía</th><th>Apellido y Nombre</th>${conDiagnostico ? '<th>Diagnóstico</th>' : ''}<th>Inicia</th><th>Vence</th></tr></thead><tbody>`;
    lista.forEach(l => {
      html += `<tr><td>${escDpam(l.jerarquia)}</td><td style="text-align:left;">${escDpam(l.nombre)}</td>${conDiagnostico ? `<td style="text-align:left;">${escDpam(l.diagnostico || '')}</td>` : ''}<td>${escDpam(l.inicia)}</td><td>${escDpam(l.vence)}</td></tr>`;
    });
    html += `</tbody></table></div>`;
  });
  return html;
}

// ---------- Cursos y Seminarios (Dicta / Asiste) ----------
let SUBVISTA_CURSOS_DPAM = 'dicta';

function renderCursosSeminariosDpam() {
  const dicta = DAM.cursosSeminarios.dicta;
  const asiste = DAM.cursosSeminarios.asiste;
  let html = `
    <div style="display:flex; gap:8px; margin-bottom:16px;">
      <button type="button" class="btn-secundario sub-tab-dpam ${SUBVISTA_CURSOS_DPAM === 'dicta' ? 'activo' : ''}" onclick="cambiarSubvistaCursosDpam('dicta')">Dicta <span class="contador">${dicta.length}</span></button>
      <button type="button" class="btn-secundario sub-tab-dpam ${SUBVISTA_CURSOS_DPAM === 'asiste' ? 'activo' : ''}" onclick="cambiarSubvistaCursosDpam('asiste')">Asiste <span class="contador">${asiste.length}</span></button>
    </div>
  `;

  if (SUBVISTA_CURSOS_DPAM === 'dicta') {
    html += `<div class="tarjeta"><h2>Personal que dicta <span class="contador">${dicta.length}</span></h2>`;
    if (!dicta.length) {
      html += '<div class="placeholder-panel">No hay cursos dictados cargados.</div>';
    } else {
      html += `<table class="tabla-datos"><thead><tr><th>Docente</th><th>Curso / Seminario</th><th>Modalidad</th><th>Inicia</th><th>Vence</th></tr></thead><tbody>`;
      dicta.forEach(c => {
        html += `<tr><td style="text-align:left;">${escDpam(c.docente)}</td><td style="text-align:left;">${escDpam(c.curso)}</td><td style="text-align:left;">${escDpam(c.modalidad)}</td><td>${escDpam(c.inicia)}</td><td>${escDpam(c.vence)}</td></tr>`;
      });
      html += `</tbody></table>`;
    }
    html += `</div>`;
  } else {
    html += `<div class="tarjeta"><h2>Personal que asiste <span class="contador">${asiste.length}</span></h2>`;
    if (!asiste.length) {
      html += '<div class="placeholder-panel">No hay asistentes a cursos cargados.</div>';
    } else {
      html += `<table class="tabla-datos"><thead><tr><th>Jerarquía</th><th>Apellido y Nombre</th><th>Curso / Seminario</th><th>Observación</th><th>Inicia</th><th>Vence</th></tr></thead><tbody>`;
      asiste.forEach(a => {
        html += `<tr><td>${escDpam(a.jerarquia)}</td><td style="text-align:left;">${escDpam(a.nombre)}</td><td style="text-align:left;">${escDpam(a.curso)}</td><td style="text-align:left;">${escDpam(a.observacion || '')}</td><td>${escDpam(a.inicia)}</td><td>${escDpam(a.vence)}</td></tr>`;
      });
      html += `</tbody></table>`;
    }
    html += `</div>`;
  }
  return html;
}

function cambiarSubvistaCursosDpam(v) {
  SUBVISTA_CURSOS_DPAM = v;
  mostrarPestanaDpam('cursos-seminarios');
}

// ---------- Comisiones ----------
function renderComisionesDpam() {
  const lista = DAM.comisiones;
  let html = `<div class="tarjeta"><h2>Comisiones <span class="contador">${lista.length}</span></h2>`;
  if (!lista.length) {
    html += '<div class="placeholder-panel">No hay personal en comisión cargado.</div>';
  } else {
    html += `<table class="tabla-datos"><thead><tr><th>Jerarquía</th><th>Apellido y Nombre</th><th>Observación</th><th>Inicia</th><th>Vence</th></tr></thead><tbody>`;
    lista.forEach(c => {
      html += `<tr><td>${escDpam(c.jerarquia)}</td><td style="text-align:left;">${escDpam(c.nombre)}</td><td style="text-align:left;">${escDpam(c.observacion || '')}</td><td>${escDpam(c.inicia || '—')}</td><td>${escDpam(c.vence || '—')}</td></tr>`;
    });
    html += `</tbody></table>`;
  }
  html += `</div>`;
  return html;
}

// ---------- Parte de Inspecciones ----------
function renderParteInspeccionesDpam() {
  const pi = DAM.parteInspecciones;
  let html = `<div class="tarjeta"><h2>Parte de Inspecciones <span class="contador">${pi.designaciones.length}</span></h2>`;
  html += `<div style="font-size:12px; color:var(--gris-500); margin-bottom:8px;">Designaciones del ${escDpam(pi.fecha)}</div>`;
  if (!pi.designaciones.length) {
    html += '<div class="placeholder-panel">No hay inspecciones designadas.</div>';
  } else {
    html += `<table class="tabla-datos"><thead><tr><th>Buque y Matrícula</th><th>Lugar de Inspección</th><th>Inspector</th><th>Ordenanza</th><th>Tipo de Inspección</th></tr></thead><tbody>`;
    pi.designaciones.forEach(d => {
      html += `<tr><td style="text-align:left;">${d.buques.map(escDpam).join('<br>')}</td><td>${escDpam(d.lugar)}</td><td>${escDpam(d.inspector)}</td><td>${escDpam(d.ordenanza)}</td><td style="text-align:left;">${escDpam(d.tipo)}</td></tr>`;
    });
    html += `</tbody></table>`;
  }
  html += `</div>`;
  return html;
}

// ---------- Empresas / Novedades diarias DEB-AL ----------
function renderEmpresasDebAlDpam() {
  const e = DAM.empresasDebAl;
  let html = `<div class="tarjeta"><h2>Empresas — Novedades diarias DEB-AL</h2>`;
  html += `
    <div style="display:flex; gap:24px; margin-bottom:12px; font-size:13px;">
      <div><strong>Fecha:</strong> ${escDpam(e.fecha)}</div>
      <div><strong>Total verificados:</strong> ${e.totalVerificados}</div>
      <div><strong>Total novedades:</strong> ${e.totalNovedades}</div>
    </div>
  `;
  if (!e.buques.length) {
    html += '<div class="placeholder-panel">No hay buques cargados.</div>';
  } else {
    html += `<table class="tabla-datos"><thead><tr><th>Fecha llegada</th><th>Puerto de llegada</th><th>DEB</th><th>Buque</th><th>IMO</th><th>Bandera</th><th>Cert. reporte</th><th>Formulario</th><th>Observación</th></tr></thead><tbody>`;
    e.buques.forEach(b => {
      html += `<tr><td>${escDpam(b.fechaLlegada)}</td><td>${escDpam(b.puertoLlegada)}</td><td>${escDpam(b.deb)}</td><td style="text-align:left;">${escDpam(b.buque)}</td><td>${escDpam(b.imo)}</td><td>${escDpam(b.bandera)}</td><td>${escDpam(b.certReporte)}</td><td>${escDpam(b.formulario)}</td><td style="text-align:left;">${escDpam(b.observacion)}</td></tr>`;
    });
    html += `</tbody></table>`;
  }
  html += `</div>`;
  return html;
}

// ---------- Oficinas (todavía sin definir) ----------
function renderOficinasDpam() {
  if (!DAM.oficinas.length) {
    return '<div class="placeholder-panel">Todavía no está definido qué oficinas/espacios van acá — queda pendiente de hablar con la gente de DPAM.</div>';
  }
  return DAM.oficinas.map(o => `<div class="tarjeta"><h2>${escDpam(o.nombre)}</h2></div>`).join('');
}

// ---------- Registro de pestañas ----------
const PESTANAS_DPAM = [
  { id: 'inicio', etiqueta: 'Inicio', render: renderInicioDpam },
  { id: 'novedades-ambientales', etiqueta: 'Novedades Ambientales', render: renderNovedadesAmbientalesDpam },
  { id: 'unidades-dependientes', etiqueta: 'Unidades Dependientes', render: renderUnidadesDependientesDpam },
  { id: 'parte-inspecciones', etiqueta: 'Parte de Inspecciones', render: renderParteInspeccionesDpam },
  { id: 'empresas-deb-al', etiqueta: 'Empresas / DEB-AL', render: renderEmpresasDebAlDpam },
  { id: 'licencias', etiqueta: 'Licencias', render: renderLicenciasDpam },
  { id: 'cursos-seminarios', etiqueta: 'Cursos / Seminarios', render: renderCursosSeminariosDpam },
  { id: 'comisiones', etiqueta: 'Comisiones', render: renderComisionesDpam },
  { id: 'oficinas', etiqueta: 'Oficinas', render: renderOficinasDpam }
];

function mostrarPestanaDpam(id) {
  const pestana = PESTANAS_DPAM.find(p => p.id === id);
  if (!pestana) return;
  sessionStorage.setItem('novedades_dpam_tab_actual', id);
  document.querySelectorAll('#tabsNavDpam .tab-link').forEach(b => b.classList.toggle('activo', b.dataset.id === id));
  document.getElementById('contenidoPanelDpam').innerHTML = pestana.render();
}

async function iniciarDashboardDpam() {
  const usuario = requerirSesion();
  if (!usuario) return;

  document.getElementById('nombreUsuarioDpam').textContent =
    (usuario.jerarquia ? usuario.jerarquia + ' ' : '') + (usuario.nombre || usuario.dni);

  const nav = document.getElementById('tabsNavDpam');
  nav.innerHTML = PESTANAS_DPAM.map(t =>
    `<button class="tab-link" data-id="${t.id}">${escDpam(t.etiqueta)}</button>`
  ).join('');
  nav.querySelectorAll('.tab-link').forEach(btn => {
    btn.addEventListener('click', () => mostrarPestanaDpam(btn.dataset.id));
  });

  mostrarPestanaDpam(PESTANAS_DPAM[0].id);
  document.getElementById('btnToggleUsuarioDpam').addEventListener('click', () => {
    document.getElementById('panelUsuarioDpam').classList.toggle('oculto');
  });
  document.getElementById('btnCerrarSesionDpam').addEventListener('click', cerrarSesion);
  document.addEventListener('click', (e) => {
    if (!e.target.closest('#menuUsuarioDpam')) document.getElementById('panelUsuarioDpam').classList.add('oculto');
  });
}
