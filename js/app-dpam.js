// ============================================================
// APP DPAM — Novedades DPAM — render de pestañas y paneles
// ============================================================
// Mismo criterio visual y de permisos que DPSN (js/app.js), en
// archivo aparte. Ahora con edición real y guardado en vivo en
// Firestore (ver js/datos-guardia-dpam.js).

const DAM = DATOS_EJEMPLO_DPAM; // alias corto
let SOLO_LECTURA_DPAM = false;

function escDpam(html) {
  const d = document.createElement('div');
  d.textContent = html ?? '';
  return d.innerHTML.replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function botonesEdicionDpam(onEditar, onEliminar) {
  if (SOLO_LECTURA_DPAM) return '';
  return `<td style="display:flex; gap:4px; justify-content:center;">
    <button type="button" class="btn-secundario" style="padding:2px 8px;" onclick="${onEditar}">Editar</button>
    <button type="button" class="btn-secundario" style="padding:2px 8px;" onclick="${onEliminar}">✕</button>
  </td>`;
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
      <h2>Parte del <span id="valorFechaParteDpam">${escDpam(p.fecha)}</span> <span class="contador">${escDpam(p.turno)}</span></h2>
      <div style="display:flex; gap:28px; flex-wrap:wrap; margin-top:10px; align-items:center;">
        <div><strong>Oficial de Guardia Saliente:</strong> ${escDpam(p.guardiaSaliente)}</div>
        <div><strong>Oficial de Guardia Entrante:</strong> ${escDpam(p.guardiaEntrante)}</div>
        ${!SOLO_LECTURA_DPAM ? `<button type="button" class="btn-secundario" style="padding:2px 10px;" onclick="uiEditarGuardiaDpam()">Editar guardia</button>` : ''}
      </div>
    </div>

    <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(160px,1fr)); gap:14px; margin-bottom:18px;">
      <button type="button" class="stat acc-1 stat-clicable" onclick="mostrarPestanaDpam('novedades-ambientales')"><div class="stat-num">${totalNovedades}</div><div class="stat-label">Novedades ambientales</div></button>
      <button type="button" class="stat acc-1 stat-clicable" onclick="mostrarPestanaDpam('unidades-dependientes')"><div class="stat-num">${totalUnidades}</div><div class="stat-label">Unidades dependientes</div></button>
      <button type="button" class="stat acc-1 stat-clicable" onclick="mostrarPestanaDpam('licencias')"><div class="stat-num">${totalLicencias}</div><div class="stat-label">Personal en licencia</div></button>
      <button type="button" class="stat acc-1 stat-clicable" onclick="mostrarPestanaDpam('comisiones')"><div class="stat-num">${totalComisiones}</div><div class="stat-label">Personal en comisión</div></button>
    </div>

    <div class="tarjeta">
      <h2>Agenda prevista para el día ${!SOLO_LECTURA_DPAM ? `<span><button type="button" class="btn-secundario" style="padding:2px 8px;" onclick="uiAgregarAgendaDpam()">+ Agregar</button></span>` : ''}</h2>
      ${!DAM.agendaDelDia.length ? '<div class="placeholder-panel">No hay actividades cargadas.</div>' : DAM.agendaDelDia.map((a, i) => `
        <div style="padding:8px 0; border-bottom:1px solid var(--gris-100); display:flex; justify-content:space-between; gap:10px; align-items:flex-start;">
          <div>
            <span class="tag" style="background:#e7f8f3; color:var(--acento);">${escDpam(a.tipo)}</span>
            <div style="margin-top:4px; font-size:13px;">${escDpam(a.texto)}</div>
          </div>
          ${!SOLO_LECTURA_DPAM ? `<div style="display:flex; gap:4px; flex-shrink:0;">
            <button type="button" class="btn-secundario" style="padding:2px 8px;" onclick="uiEditarAgendaDpam(${i})">Editar</button>
            <button type="button" class="btn-secundario" style="padding:2px 8px;" onclick="eliminarAgendaDpam(${i})">✕</button>
          </div>` : ''}
        </div>
      `).join('')}
    </div>
  `;
  return html;
}

function uiEditarGuardiaDpam() {
  abrirModalFormularioDpam('Editar guardia', [
    { id: 'saliente', label: 'Oficial de Guardia Saliente' },
    { id: 'entrante', label: 'Oficial de Guardia Entrante' },
    { id: 'fecha', label: 'Fecha del parte (DD/MM/AAAA)' },
    { id: 'turno', label: 'Turno (Mañana / Tarde)' }
  ], { saliente: DAM.guardia.saliente, entrante: DAM.guardia.entrante, fecha: DAM.parte.fecha, turno: DAM.parte.turno }, (datos) => {
    DAM.guardia.saliente = datos.saliente;
    DAM.guardia.entrante = datos.entrante;
    DAM.parte.guardiaSaliente = datos.saliente;
    DAM.parte.guardiaEntrante = datos.entrante;
    DAM.parte.fecha = datos.fecha;
    DAM.parte.turno = datos.turno;
    persistirDatosGuardiaDpam();
    refrescarPestanaActualDpam();
  });
}

function uiAgregarAgendaDpam() {
  abrirModalFormularioDpam('Agregar actividad a la agenda', [
    { id: 'tipo', label: 'Tipo (Académica / Operativa / etc.)', default: 'Operativa' },
    { id: 'texto', label: 'Detalle', tipo: 'textarea' }
  ], {}, (datos) => {
    DAM.agendaDelDia.push({ tipo: datos.tipo, texto: datos.texto });
    persistirDatosGuardiaDpam();
    refrescarPestanaActualDpam();
  });
}

function uiEditarAgendaDpam(i) {
  const actual = DAM.agendaDelDia[i];
  abrirModalFormularioDpam('Editar actividad', [
    { id: 'tipo', label: 'Tipo (Académica / Operativa / etc.)' },
    { id: 'texto', label: 'Detalle', tipo: 'textarea' }
  ], actual, (datos) => {
    DAM.agendaDelDia[i] = { tipo: datos.tipo, texto: datos.texto };
    persistirDatosGuardiaDpam();
    refrescarPestanaActualDpam();
  });
}

function eliminarAgendaDpam(i) {
  if (!confirm('¿Eliminar esta actividad?')) return;
  DAM.agendaDelDia.splice(i, 1);
  persistirDatosGuardiaDpam();
  refrescarPestanaActualDpam();
}

// ---------- Bloques modulares genéricos (texto / tabla) ----------
function renderBloquesDpam(seccion, tituloPanel, etiquetaOrigen) {
  const lista = Array.isArray(DAM[seccion]) ? DAM[seccion] : [];
  let html = `<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px; flex-wrap:wrap; gap:8px;">
    <h2 style="margin:0; border:none; padding:0;">${escDpam(tituloPanel)} <span class="contador">${lista.length}</span></h2>
    ${!SOLO_LECTURA_DPAM ? `<div style="display:flex; gap:8px;">
      <button type="button" class="btn-primario" onclick="uiAgregarBloqueTextoDpam('${seccion}', '${escDpam(etiquetaOrigen)}')">+ Agregar texto</button>
      <button type="button" class="btn-secundario" onclick="uiAgregarBloqueTablaDpam('${seccion}', '${escDpam(etiquetaOrigen)}')">+ Agregar tabla</button>
    </div>` : ''}
  </div>`;

  if (!lista.length) { html += '<div class="placeholder-panel">No hay nada cargado todavía.</div>'; return html; }

  lista.forEach((b, i) => {
    html += `<div class="tarjeta">
      <h2>${escDpam(b.titulo || '(sin título)')} ${b.origen ? `<span class="contador">${escDpam(b.origen)}</span>` : ''}</h2>`;
    if (b.tipoBloque === 'texto') {
      html += `<div style="font-size:13.5px; line-height:1.55; white-space:pre-wrap;">${escDpam(b.contenido || '')}</div>`;
    } else {
      html += `<table class="tabla-datos"><thead><tr>${b.columnas.map(c => `<th>${escDpam(c)}</th>`).join('')}${!SOLO_LECTURA_DPAM ? '<th></th>' : ''}</tr></thead><tbody>`;
      (b.filas || []).forEach((fila, fIdx) => {
        html += `<tr>${fila.map((val, cIdx) => SOLO_LECTURA_DPAM
          ? `<td style="text-align:left;">${escDpam(val)}</td>`
          : `<td style="text-align:left;"><input type="text" value="${escDpam(val)}" style="width:100%; border:1px solid var(--gris-100); border-radius:4px; padding:4px 6px;" onchange="editarCeldaTablaDpam('${seccion}',${i},${fIdx},${cIdx},this.value)"></td>`
        ).join('')}${!SOLO_LECTURA_DPAM ? `<td><button type="button" class="btn-secundario" style="padding:2px 8px;" onclick="eliminarFilaTablaDpam('${seccion}',${i},${fIdx})">✕</button></td>` : ''}</tr>`;
      });
      html += `</tbody></table>`;
      if (!SOLO_LECTURA_DPAM) html += `<button type="button" class="btn-secundario" style="margin-top:8px; padding:2px 8px;" onclick="uiAgregarFilaTablaDpam('${seccion}',${i})">+ Agregar fila</button>`;
    }
    if (!SOLO_LECTURA_DPAM) html += `<div style="margin-top:10px; display:flex; gap:6px;">
      <button type="button" class="btn-secundario" style="padding:2px 8px;" onclick="uiEditarBloqueDpam('${seccion}',${i})">Editar título/origen</button>
      <button type="button" class="btn-secundario" style="padding:2px 8px;" onclick="eliminarBloqueDpam('${seccion}',${i})">Eliminar bloque</button>
    </div>`;
    html += `</div>`;
  });
  return html;
}

function renderNovedadesAmbientalesDpam() { return renderBloquesDpam('novedadesAmbientales', 'Novedades Ambientales', 'Origen (ej. SANT)'); }
function renderOficinasDpam() { return renderBloquesDpam('oficinas', 'Oficinas', 'Oficina'); }

// ---------- Unidades Dependientes (tabla estructurada editable) ----------
function uiAgregarUnidadDpam() {
  abrirModalFormularioDpam('Agregar unidad dependiente', [
    { id: 'unidad', label: 'Unidad (nombre)' }, { id: 'tipo', label: 'Tipo' },
    { id: 'condicion', label: 'Condición' }, { id: 'estado', label: 'Situación', tipo: 'textarea' }
  ], {}, (d) => { DAM.unidadesDependientes.push(d); persistirDatosGuardiaDpam(); refrescarPestanaActualDpam(); });
}
function uiEditarUnidadDpam(i) {
  abrirModalFormularioDpam('Editar unidad dependiente', [
    { id: 'unidad', label: 'Unidad (nombre)' }, { id: 'tipo', label: 'Tipo' },
    { id: 'condicion', label: 'Condición' }, { id: 'estado', label: 'Situación', tipo: 'textarea' }
  ], DAM.unidadesDependientes[i], (d) => { DAM.unidadesDependientes[i] = d; persistirDatosGuardiaDpam(); refrescarPestanaActualDpam(); });
}
function eliminarUnidadDpam(i) {
  if (!confirm('¿Eliminar esta unidad?')) return;
  DAM.unidadesDependientes.splice(i, 1); persistirDatosGuardiaDpam(); refrescarPestanaActualDpam();
}
function renderUnidadesDependientesDpam() {
  const lista = DAM.unidadesDependientes;
  let html = `<div class="tarjeta"><h2>Unidades Dependientes DPAM <span class="contador">${lista.length}</span></h2>`;
  if (!SOLO_LECTURA_DPAM) html += `<button class="btn-primario" type="button" style="margin-bottom:12px;" onclick="uiAgregarUnidadDpam()">+ Agregar unidad</button>`;
  if (!lista.length) {
    html += '<div class="placeholder-panel">No hay unidades cargadas.</div>';
  } else {
    html += `<table class="tabla-datos"><thead><tr><th>Unidad</th><th>Tipo</th><th>Condición</th><th>Situación</th>${!SOLO_LECTURA_DPAM ? '<th></th>' : ''}</tr></thead><tbody>`;
    lista.forEach((u, i) => {
      html += `<tr><td style="text-align:left;">${escDpam(u.unidad)}</td><td>${escDpam(u.tipo)}</td><td>${escDpam(u.condicion)}</td><td style="text-align:left;">${escDpam(u.estado)}</td>${botonesEdicionDpam(`uiEditarUnidadDpam(${i})`, `eliminarUnidadDpam(${i})`)}</tr>`;
    });
    html += `</tbody></table>`;
  }
  html += `</div>`;
  return html;
}

// ---------- Licencias (ordenadas por jerarquía, con precarga) ----------
function uiAgregarLicenciaDpam(clave) {
  abrirModalFormularioDpam('Agregar licencia', [
    { id: 'jerarquia', label: 'Jerarquía (código 6 letras)' }, { id: 'nombre', label: 'Apellido y Nombre' },
    { id: 'inicia', label: 'Inicia (DD/MM/AAAA)' }, { id: 'vence', label: 'Vence (DD/MM/AAAA)' },
    { id: 'diagnostico', label: 'Diagnóstico (solo si corresponde)' }
  ], {}, (d) => {
    if (!DAM.licencias[clave]) DAM.licencias[clave] = [];
    DAM.licencias[clave].push(d);
    persistirDatosGuardiaDpam(); refrescarPestanaActualDpam();
  });
}
function uiEditarLicenciaDpam(clave, idx) {
  abrirModalFormularioDpam('Editar licencia', [
    { id: 'jerarquia', label: 'Jerarquía (código 6 letras)' }, { id: 'nombre', label: 'Apellido y Nombre' },
    { id: 'inicia', label: 'Inicia (DD/MM/AAAA)' }, { id: 'vence', label: 'Vence (DD/MM/AAAA)' },
    { id: 'diagnostico', label: 'Diagnóstico (solo si corresponde)' }
  ], DAM.licencias[clave][idx], (d) => {
    DAM.licencias[clave][idx] = d;
    persistirDatosGuardiaDpam(); refrescarPestanaActualDpam();
  });
}
function eliminarLicenciaDpam(clave, idx) {
  if (!confirm('¿Eliminar esta licencia?')) return;
  DAM.licencias[clave].splice(idx, 1);
  persistirDatosGuardiaDpam(); refrescarPestanaActualDpam();
}
function renderLicenciasDpam() {
  const categorias = DAM.categoriasLicencia;
  let html = '';
  if (!SOLO_LECTURA_DPAM) html += `<button class="btn-secundario" type="button" style="margin-bottom:14px;" onclick="uiPrecargarDpam('licencias')">+ Precargar licencia</button>`;
  html += precargasHtmlDpam('licencias');
  categorias.forEach(c => {
    const lista = DAM.licencias[c.clave] || [];
    const conDiagnostico = !!c.diagnostico;
    html += `<div class="tarjeta"><h2>${escDpam(c.etiqueta)} <span class="contador">${lista.length}</span></h2>`;
    if (!SOLO_LECTURA_DPAM) html += `<button class="btn-primario" type="button" style="margin-bottom:10px;" onclick="uiAgregarLicenciaDpam('${c.clave}')">+ Agregar</button>`;
    if (!lista.length) {
      html += '<div class="placeholder-panel">No hay nadie cargado en esta categoría.</div>';
    } else {
      const indicesOrdenados = lista.map((l, idx) => idx).sort((ia, ib) => compararPorJerarquia(lista[ia].jerarquia, lista[ib].jerarquia));
      html += `<table class="tabla-datos"><thead><tr><th>Jerarquía</th><th>Apellido y Nombre</th>${conDiagnostico ? '<th>Diagnóstico</th>' : ''}<th>Inicia</th><th>Vence</th>${!SOLO_LECTURA_DPAM ? '<th></th>' : ''}</tr></thead><tbody>`;
      indicesOrdenados.forEach(idx => {
        const l = lista[idx];
        html += `<tr><td>${escDpam(l.jerarquia)}</td><td style="text-align:left;">${escDpam(l.nombre)}</td>${conDiagnostico ? `<td style="text-align:left;">${escDpam(l.diagnostico || '')}</td>` : ''}<td>${escDpam(l.inicia)}</td><td>${escDpam(l.vence)}</td>${botonesEdicionDpam(`uiEditarLicenciaDpam('${c.clave}',${idx})`, `eliminarLicenciaDpam('${c.clave}',${idx})`)}</tr>`;
      });
      html += `</tbody></table>`;
    }
    html += `</div>`;
  });
  return html;
}

// ---------- Cursos y Seminarios (Dicta / Asiste) ----------
let SUBVISTA_CURSOS_DPAM = 'dicta';
function cambiarSubvistaCursosDpam(v) { SUBVISTA_CURSOS_DPAM = v; mostrarPestanaDpam('cursos-seminarios'); }

function uiAgregarCursoDictaDpam() {
  abrirModalFormularioDpam('Agregar curso dictado', [
    { id: 'docente', label: 'Docente' }, { id: 'curso', label: 'Curso / Seminario' },
    { id: 'modalidad', label: 'Modalidad' }, { id: 'inicia', label: 'Inicia (DD/MM/AAAA)' }, { id: 'vence', label: 'Vence (DD/MM/AAAA)' }
  ], {}, (d) => { DAM.cursosSeminarios.dicta.push(d); persistirDatosGuardiaDpam(); refrescarPestanaActualDpam(); });
}
function uiEditarCursoDictaDpam(i) {
  abrirModalFormularioDpam('Editar curso dictado', [
    { id: 'docente', label: 'Docente' }, { id: 'curso', label: 'Curso / Seminario' },
    { id: 'modalidad', label: 'Modalidad' }, { id: 'inicia', label: 'Inicia (DD/MM/AAAA)' }, { id: 'vence', label: 'Vence (DD/MM/AAAA)' }
  ], DAM.cursosSeminarios.dicta[i], (d) => { DAM.cursosSeminarios.dicta[i] = d; persistirDatosGuardiaDpam(); refrescarPestanaActualDpam(); });
}
function eliminarCursoDictaDpam(i) {
  if (!confirm('¿Eliminar?')) return;
  DAM.cursosSeminarios.dicta.splice(i, 1); persistirDatosGuardiaDpam(); refrescarPestanaActualDpam();
}
function uiAgregarCursoAsisteDpam() {
  abrirModalFormularioDpam('Agregar asistente a curso', [
    { id: 'jerarquia', label: 'Jerarquía' }, { id: 'nombre', label: 'Apellido y Nombre' }, { id: 'curso', label: 'Curso / Seminario' },
    { id: 'observacion', label: 'Observación' }, { id: 'inicia', label: 'Inicia (DD/MM/AAAA)' }, { id: 'vence', label: 'Vence (DD/MM/AAAA)' }
  ], {}, (d) => { DAM.cursosSeminarios.asiste.push(d); persistirDatosGuardiaDpam(); refrescarPestanaActualDpam(); });
}
function uiEditarCursoAsisteDpam(i) {
  abrirModalFormularioDpam('Editar asistente a curso', [
    { id: 'jerarquia', label: 'Jerarquía' }, { id: 'nombre', label: 'Apellido y Nombre' }, { id: 'curso', label: 'Curso / Seminario' },
    { id: 'observacion', label: 'Observación' }, { id: 'inicia', label: 'Inicia (DD/MM/AAAA)' }, { id: 'vence', label: 'Vence (DD/MM/AAAA)' }
  ], DAM.cursosSeminarios.asiste[i], (d) => { DAM.cursosSeminarios.asiste[i] = d; persistirDatosGuardiaDpam(); refrescarPestanaActualDpam(); });
}
function eliminarCursoAsisteDpam(i) {
  if (!confirm('¿Eliminar?')) return;
  DAM.cursosSeminarios.asiste.splice(i, 1); persistirDatosGuardiaDpam(); refrescarPestanaActualDpam();
}

function renderCursosSeminariosDpam() {
  const dicta = DAM.cursosSeminarios.dicta;
  const asiste = DAM.cursosSeminarios.asiste;
  let html = `<div style="display:flex; gap:8px; margin-bottom:16px;">
    <button type="button" class="btn-secundario sub-tab-dpam ${SUBVISTA_CURSOS_DPAM === 'dicta' ? 'activo' : ''}" onclick="cambiarSubvistaCursosDpam('dicta')">Dicta <span class="contador">${dicta.length}</span></button>
    <button type="button" class="btn-secundario sub-tab-dpam ${SUBVISTA_CURSOS_DPAM === 'asiste' ? 'activo' : ''}" onclick="cambiarSubvistaCursosDpam('asiste')">Asiste <span class="contador">${asiste.length}</span></button>
  </div>`;

  if (SUBVISTA_CURSOS_DPAM === 'dicta') {
    html += `<div class="tarjeta"><h2>Personal que dicta <span class="contador">${dicta.length}</span></h2>`;
    if (!SOLO_LECTURA_DPAM) html += `<button class="btn-primario" type="button" style="margin-bottom:10px;" onclick="uiAgregarCursoDictaDpam()">+ Agregar</button>`;
    if (!dicta.length) {
      html += '<div class="placeholder-panel">No hay cursos dictados cargados.</div>';
    } else {
      html += `<table class="tabla-datos"><thead><tr><th>Docente</th><th>Curso / Seminario</th><th>Modalidad</th><th>Inicia</th><th>Vence</th>${!SOLO_LECTURA_DPAM ? '<th></th>' : ''}</tr></thead><tbody>`;
      dicta.forEach((c, i) => {
        html += `<tr><td style="text-align:left;">${escDpam(c.docente)}</td><td style="text-align:left;">${escDpam(c.curso)}</td><td style="text-align:left;">${escDpam(c.modalidad)}</td><td>${escDpam(c.inicia)}</td><td>${escDpam(c.vence)}</td>${botonesEdicionDpam(`uiEditarCursoDictaDpam(${i})`, `eliminarCursoDictaDpam(${i})`)}</tr>`;
      });
      html += `</tbody></table>`;
    }
    html += `</div>`;
  } else {
    html += `<div class="tarjeta"><h2>Personal que asiste <span class="contador">${asiste.length}</span></h2>`;
    if (!SOLO_LECTURA_DPAM) html += `<button class="btn-primario" type="button" style="margin-bottom:10px;" onclick="uiAgregarCursoAsisteDpam()">+ Agregar</button>`;
    if (!asiste.length) {
      html += '<div class="placeholder-panel">No hay asistentes a cursos cargados.</div>';
    } else {
      html += `<table class="tabla-datos"><thead><tr><th>Jerarquía</th><th>Apellido y Nombre</th><th>Curso / Seminario</th><th>Observación</th><th>Inicia</th><th>Vence</th>${!SOLO_LECTURA_DPAM ? '<th></th>' : ''}</tr></thead><tbody>`;
      asiste.forEach((a, i) => {
        html += `<tr><td>${escDpam(a.jerarquia)}</td><td style="text-align:left;">${escDpam(a.nombre)}</td><td style="text-align:left;">${escDpam(a.curso)}</td><td style="text-align:left;">${escDpam(a.observacion || '')}</td><td>${escDpam(a.inicia)}</td><td>${escDpam(a.vence)}</td>${botonesEdicionDpam(`uiEditarCursoAsisteDpam(${i})`, `eliminarCursoAsisteDpam(${i})`)}</tr>`;
      });
      html += `</tbody></table>`;
    }
    html += `</div>`;
  }
  return html;
}

// ---------- Comisiones (ordenadas por jerarquía, con precarga) ----------
function uiAgregarComisionDpam() {
  abrirModalFormularioDpam('Agregar comisión', [
    { id: 'jerarquia', label: 'Jerarquía (código 6 letras)' }, { id: 'nombre', label: 'Apellido y Nombre' },
    { id: 'observacion', label: 'Observación' }, { id: 'inicia', label: 'Inicia (DD/MM/AAAA)' }, { id: 'vence', label: 'Vence (DD/MM/AAAA)' }
  ], {}, (d) => { DAM.comisiones.push(d); persistirDatosGuardiaDpam(); refrescarPestanaActualDpam(); });
}
function uiEditarComisionDpam(i) {
  abrirModalFormularioDpam('Editar comisión', [
    { id: 'jerarquia', label: 'Jerarquía (código 6 letras)' }, { id: 'nombre', label: 'Apellido y Nombre' },
    { id: 'observacion', label: 'Observación' }, { id: 'inicia', label: 'Inicia (DD/MM/AAAA)' }, { id: 'vence', label: 'Vence (DD/MM/AAAA)' }
  ], DAM.comisiones[i], (d) => { DAM.comisiones[i] = d; persistirDatosGuardiaDpam(); refrescarPestanaActualDpam(); });
}
function eliminarComisionDpam(i) {
  if (!confirm('¿Eliminar?')) return;
  DAM.comisiones.splice(i, 1); persistirDatosGuardiaDpam(); refrescarPestanaActualDpam();
}
function renderComisionesDpam() {
  const indicesOrdenados = DAM.comisiones.map((c, idx) => idx).sort((ia, ib) => compararPorJerarquia(DAM.comisiones[ia].jerarquia, DAM.comisiones[ib].jerarquia));
  let html = `<div class="tarjeta"><h2>Comisiones <span class="contador">${DAM.comisiones.length}</span></h2>`;
  if (!SOLO_LECTURA_DPAM) {
    html += `<div style="display:flex; gap:10px; margin-bottom:12px; flex-wrap:wrap;">
      <button class="btn-primario" type="button" onclick="uiAgregarComisionDpam()">+ Agregar</button>
      <button class="btn-secundario" type="button" onclick="uiPrecargarDpam('comisiones')">+ Precargar</button>
    </div>`;
  }
  html += precargasHtmlDpam('comisiones');
  if (!DAM.comisiones.length) {
    html += '<div class="placeholder-panel">No hay personal en comisión cargado.</div>';
  } else {
    html += `<table class="tabla-datos"><thead><tr><th>Jerarquía</th><th>Apellido y Nombre</th><th>Observación</th><th>Inicia</th><th>Vence</th>${!SOLO_LECTURA_DPAM ? '<th></th>' : ''}</tr></thead><tbody>`;
    indicesOrdenados.forEach(idx => {
      const c = DAM.comisiones[idx];
      html += `<tr><td>${escDpam(c.jerarquia)}</td><td style="text-align:left;">${escDpam(c.nombre)}</td><td style="text-align:left;">${escDpam(c.observacion || '')}</td><td>${escDpam(c.inicia || '—')}</td><td>${escDpam(c.vence || '—')}</td>${botonesEdicionDpam(`uiEditarComisionDpam(${idx})`, `eliminarComisionDpam(${idx})`)}</tr>`;
    });
    html += `</tbody></table>`;
  }
  html += `</div>`;
  return html;
}

// ---------- Parte de Inspecciones ----------
function uiAgregarInspeccionDpam() {
  abrirModalFormularioDpam('Agregar designación de inspección', [
    { id: 'buques', label: 'Buque(s) y matrícula (uno por línea)', tipo: 'textarea' },
    { id: 'lugar', label: 'Lugar de inspección' }, { id: 'inspector', label: 'Inspector' },
    { id: 'ordenanza', label: 'Ordenanza' }, { id: 'tipo', label: 'Tipo de inspección' }
  ], {}, (d) => {
    DAM.parteInspecciones.designaciones.push({ buques: d.buques.split('\n').map(s => s.trim()).filter(Boolean), lugar: d.lugar, inspector: d.inspector, ordenanza: d.ordenanza, tipo: d.tipo });
    persistirDatosGuardiaDpam(); refrescarPestanaActualDpam();
  });
}
function uiEditarInspeccionDpam(i) {
  const actual = DAM.parteInspecciones.designaciones[i];
  abrirModalFormularioDpam('Editar designación', [
    { id: 'buques', label: 'Buque(s) y matrícula (uno por línea)', tipo: 'textarea' },
    { id: 'lugar', label: 'Lugar de inspección' }, { id: 'inspector', label: 'Inspector' },
    { id: 'ordenanza', label: 'Ordenanza' }, { id: 'tipo', label: 'Tipo de inspección' }
  ], { ...actual, buques: actual.buques.join('\n') }, (d) => {
    DAM.parteInspecciones.designaciones[i] = { buques: d.buques.split('\n').map(s => s.trim()).filter(Boolean), lugar: d.lugar, inspector: d.inspector, ordenanza: d.ordenanza, tipo: d.tipo };
    persistirDatosGuardiaDpam(); refrescarPestanaActualDpam();
  });
}
function eliminarInspeccionDpam(i) {
  if (!confirm('¿Eliminar?')) return;
  DAM.parteInspecciones.designaciones.splice(i, 1); persistirDatosGuardiaDpam(); refrescarPestanaActualDpam();
}
function renderParteInspeccionesDpam() {
  const pi = DAM.parteInspecciones;
  let html = `<div class="tarjeta">
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
      <h2 style="border:none; padding:0; margin:0;">Parte de Inspecciones <span class="contador">${pi.designaciones.length}</span></h2>
      <div style="display:flex; gap:8px;">
        ${!SOLO_LECTURA_DPAM ? `<button class="btn-primario" type="button" onclick="uiAgregarInspeccionDpam()">+ Agregar</button>` : ''}
        <button class="btn-secundario" type="button" onclick="exportarInspeccionesDpamExcel()">Exportar Excel</button>
      </div>
    </div>
    <div style="font-size:12px; color:var(--gris-500); margin:8px 0;">Designaciones del ${escDpam(pi.fecha)}</div>`;
  if (!pi.designaciones.length) {
    html += '<div class="placeholder-panel">No hay inspecciones designadas.</div>';
  } else {
    html += `<table class="tabla-datos"><thead><tr><th>Buque y Matrícula</th><th>Lugar de Inspección</th><th>Inspector</th><th>Ordenanza</th><th>Tipo de Inspección</th>${!SOLO_LECTURA_DPAM ? '<th></th>' : ''}</tr></thead><tbody>`;
    pi.designaciones.forEach((d, i) => {
      html += `<tr><td style="text-align:left;">${d.buques.map(escDpam).join('<br>')}</td><td>${escDpam(d.lugar)}</td><td>${escDpam(d.inspector)}</td><td>${escDpam(d.ordenanza)}</td><td style="text-align:left;">${escDpam(d.tipo)}</td>${botonesEdicionDpam(`uiEditarInspeccionDpam(${i})`, `eliminarInspeccionDpam(${i})`)}</tr>`;
    });
    html += `</tbody></table>`;
  }
  html += `</div>`;
  return html;
}

// ---------- Empresas / Novedades diarias DEB-AL ----------
function uiAgregarEmpresaDpam() {
  abrirModalFormularioDpam('Agregar buque — DEB-AL', [
    { id: 'fechaLlegada', label: 'Fecha y hora de llegada' }, { id: 'puertoLlegada', label: 'Puerto de llegada' },
    { id: 'deb', label: 'DEB' }, { id: 'buque', label: 'Buque' }, { id: 'imo', label: 'IMO' }, { id: 'bandera', label: 'Bandera' },
    { id: 'certReporte', label: 'Cert. reporte (Sí/No)' }, { id: 'formulario', label: 'Formulario (Sí/No)' }, { id: 'observacion', label: 'Observación' }
  ], {}, (d) => { DAM.empresasDebAl.buques.push(d); persistirDatosGuardiaDpam(); refrescarPestanaActualDpam(); });
}
function uiEditarEmpresaDpam(i) {
  abrirModalFormularioDpam('Editar buque — DEB-AL', [
    { id: 'fechaLlegada', label: 'Fecha y hora de llegada' }, { id: 'puertoLlegada', label: 'Puerto de llegada' },
    { id: 'deb', label: 'DEB' }, { id: 'buque', label: 'Buque' }, { id: 'imo', label: 'IMO' }, { id: 'bandera', label: 'Bandera' },
    { id: 'certReporte', label: 'Cert. reporte (Sí/No)' }, { id: 'formulario', label: 'Formulario (Sí/No)' }, { id: 'observacion', label: 'Observación' }
  ], DAM.empresasDebAl.buques[i], (d) => { DAM.empresasDebAl.buques[i] = d; persistirDatosGuardiaDpam(); refrescarPestanaActualDpam(); });
}
function eliminarEmpresaDpam(i) {
  if (!confirm('¿Eliminar?')) return;
  DAM.empresasDebAl.buques.splice(i, 1); persistirDatosGuardiaDpam(); refrescarPestanaActualDpam();
}
function uiEditarResumenDebAlDpam() {
  abrirModalFormularioDpam('Editar resumen DEB-AL', [
    { id: 'fecha', label: 'Fecha' }, { id: 'totalVerificados', label: 'Total verificados' }, { id: 'totalNovedades', label: 'Total novedades' }
  ], DAM.empresasDebAl, (d) => {
    DAM.empresasDebAl.fecha = d.fecha;
    DAM.empresasDebAl.totalVerificados = parseInt(d.totalVerificados, 10) || 0;
    DAM.empresasDebAl.totalNovedades = parseInt(d.totalNovedades, 10) || 0;
    persistirDatosGuardiaDpam(); refrescarPestanaActualDpam();
  });
}
function renderEmpresasDebAlDpam() {
  const e = DAM.empresasDebAl;
  let html = `<div class="tarjeta">
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
      <h2 style="border:none; padding:0; margin:0;">Empresas — Novedades diarias DEB-AL</h2>
      <div style="display:flex; gap:8px;">
        ${!SOLO_LECTURA_DPAM ? `<button class="btn-primario" type="button" onclick="uiAgregarEmpresaDpam()">+ Agregar buque</button>` : ''}
        <button class="btn-secundario" type="button" onclick="exportarEmpresasDebAlExcel()">Exportar Excel</button>
      </div>
    </div>
    <div style="display:flex; gap:24px; margin:12px 0; font-size:13px; align-items:center;">
      <div><strong>Fecha:</strong> ${escDpam(e.fecha)}</div>
      <div><strong>Total verificados:</strong> ${e.totalVerificados}</div>
      <div><strong>Total novedades:</strong> ${e.totalNovedades}</div>
      ${!SOLO_LECTURA_DPAM ? `<button class="btn-secundario" type="button" style="padding:2px 8px;" onclick="uiEditarResumenDebAlDpam()">Editar</button>` : ''}
    </div>`;
  if (!e.buques.length) {
    html += '<div class="placeholder-panel">No hay buques cargados.</div>';
  } else {
    html += `<table class="tabla-datos"><thead><tr><th>Fecha llegada</th><th>Puerto de llegada</th><th>DEB</th><th>Buque</th><th>IMO</th><th>Bandera</th><th>Cert. reporte</th><th>Formulario</th><th>Observación</th>${!SOLO_LECTURA_DPAM ? '<th></th>' : ''}</tr></thead><tbody>`;
    e.buques.forEach((b, i) => {
      html += `<tr><td>${escDpam(b.fechaLlegada)}</td><td>${escDpam(b.puertoLlegada)}</td><td>${escDpam(b.deb)}</td><td style="text-align:left;">${escDpam(b.buque)}</td><td>${escDpam(b.imo)}</td><td>${escDpam(b.bandera)}</td><td>${escDpam(b.certReporte)}</td><td>${escDpam(b.formulario)}</td><td style="text-align:left;">${escDpam(b.observacion)}</td>${botonesEdicionDpam(`uiEditarEmpresaDpam(${i})`, `eliminarEmpresaDpam(${i})`)}</tr>`;
    });
    html += `</tbody></table>`;
  }
  html += `</div>`;
  return html;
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
function refrescarPestanaActualDpam() {
  const idActual = sessionStorage.getItem('novedades_dpam_tab_actual');
  if (idActual) mostrarPestanaDpam(idActual); else mostrarPestanaDpam('inicio');
}

// ---------- Avatar / foto de perfil (mismo criterio que DPSN, archivo compartido) ----------
function claveFotoPerfilDpam(usuario) { return `novedades_dpsn_foto_${usuario.dni}`; } // misma clave: 1 sola foto por persona, en cualquier dirección
function refFotoPerfilDpam(usuario) { return db.collection('fotosPerfil').doc(usuario.uid); }

async function cargarFotoPerfilDpam(usuario) {
  if (DEMO_MODE || !usuario.uid) return;
  try {
    const doc = await refFotoPerfilDpam(usuario).get();
    if (doc.exists && doc.data().foto) {
      try { localStorage.setItem(claveFotoPerfilDpam(usuario), doc.data().foto); } catch (e) {}
      renderizarAvatarDpam(usuario);
    }
  } catch (err) { console.log('DPAM: no se pudo traer la foto de perfil:', err); }
}
function inicialesUsuarioDpam(usuario) {
  const nombre = (usuario.nombre || '').trim();
  if (!nombre) return (usuario.dni || '—').slice(0, 2).toUpperCase();
  const porComa = nombre.split(',').map(s => s.trim()).filter(Boolean);
  if (porComa.length >= 2) return (porComa[0][0] + porComa[1][0]).toUpperCase();
  const palabras = nombre.split(/\s+/).filter(Boolean);
  if (palabras.length >= 2) return (palabras[0][0] + palabras[1][0]).toUpperCase();
  return nombre.slice(0, 2).toUpperCase();
}
function renderizarAvatarDpam(usuario) {
  const iniciales = inicialesUsuarioDpam(usuario);
  let foto = null;
  try { foto = localStorage.getItem(claveFotoPerfilDpam(usuario)); } catch (e) {}
  [document.getElementById('avatarChipDpam'), document.getElementById('avatarGrandeDpam')].forEach(el => {
    if (!el) return;
    if (foto) { el.style.backgroundImage = `url(${foto})`; el.textContent = ''; }
    else { el.style.backgroundImage = ''; el.textContent = iniciales; }
  });
}
function procesarFotoPerfilDpam(usuario, archivo) {
  if (!archivo) return;
  if (!archivo.type.startsWith('image/')) { alert('Elegí un archivo de imagen (jpg, png...).'); return; }
  const lector = new FileReader();
  lector.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      const tam = 160;
      const canvas = document.createElement('canvas');
      canvas.width = tam; canvas.height = tam;
      const ctx = canvas.getContext('2d');
      const lado = Math.min(img.width, img.height);
      const sx = (img.width - lado) / 2, sy = (img.height - lado) / 2;
      ctx.drawImage(img, sx, sy, lado, lado, 0, 0, tam, tam);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
      try { localStorage.setItem(claveFotoPerfilDpam(usuario), dataUrl); renderizarAvatarDpam(usuario); }
      catch (err) { alert('No se pudo guardar la foto en este navegador.'); return; }
      if (!DEMO_MODE && usuario.uid) {
        refFotoPerfilDpam(usuario).set({ foto: dataUrl, actualizado: new Date().toISOString() }).catch(err => console.log('DPAM: no se pudo subir la foto:', err));
      }
    };
    img.onerror = () => alert('No se pudo leer esa imagen.');
    img.src = e.target.result;
  };
  lector.readAsDataURL(archivo);
}

// ---------- Inicio del dashboard ----------
async function iniciarDashboardDpam() {
  const usuario = requerirSesion();
  if (!usuario) return;

  if (!puedeVer(usuario)) {
    alert('Tu usuario no tiene acceso al sistema. Contactá al administrador.');
    cerrarSesion();
    return;
  }
  SOLO_LECTURA_DPAM = !puedeEditar(usuario);

  document.getElementById('nombreUsuarioDpam').textContent = (usuario.jerarquia ? usuario.jerarquia + ' ' : '') + (usuario.nombre || usuario.dni);
  document.getElementById('rolPillDpam').textContent = SOLO_LECTURA_DPAM ? 'Solo lectura' : 'Administrador';
  renderizarAvatarDpam(usuario);
  cargarFotoPerfilDpam(usuario);

  document.getElementById('btnCambiarFotoDpam').addEventListener('click', (e) => { e.stopPropagation(); document.getElementById('inputFotoPerfilDpam').click(); });
  document.getElementById('inputFotoPerfilDpam').addEventListener('change', (e) => {
    procesarFotoPerfilDpam(usuario, e.target.files && e.target.files[0]);
    e.target.value = '';
    document.getElementById('panelUsuarioDpam').classList.add('oculto');
  });
  if (!DEMO_MODE) document.getElementById('btnCambiarClaveDpam').classList.remove('oculto');
  if (!DEMO_MODE && usuario.administradorGlobal) document.getElementById('btnActividadDpam').classList.remove('oculto');

  document.getElementById('btnExportarGlobalDpam').onclick = () => abrirModalExportarGuardiaDpam();
  document.getElementById('btnVistaPreviaDpam').onclick = () => abrirModalExportarGuardiaDpam({ vistaPrevia: true });
  document.getElementById('btnRestauracionDpam').addEventListener('click', abrirModalRestauracionDpam);

  // Menús desplegables
  [['btnToggleLinksDpam', 'panelLinksDpam'], ['btnToggleUsuarioDpam', 'panelUsuarioDpam']].forEach(([boton, panel]) => {
    const b = document.getElementById(boton), p = document.getElementById(panel);
    if (!b || !p) return;
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      const abierto = !p.classList.contains('oculto');
      document.getElementById('panelLinksDpam').classList.add('oculto');
      document.getElementById('panelUsuarioDpam').classList.add('oculto');
      if (!abierto) p.classList.remove('oculto');
    });
  });
  document.addEventListener('click', () => {
    document.getElementById('panelLinksDpam').classList.add('oculto');
    document.getElementById('panelUsuarioDpam').classList.add('oculto');
  });

  const nav = document.getElementById('tabsNavDpam');
  nav.innerHTML = PESTANAS_DPAM.map(t => `<button class="tab-link" data-id="${t.id}">${escDpam(t.etiqueta)}</button>`).join('');
  nav.querySelectorAll('.tab-link').forEach(btn => btn.addEventListener('click', () => mostrarPestanaDpam(btn.dataset.id)));

  document.getElementById('contenidoPanelDpam').innerHTML = '<div class="placeholder-panel">Cargando datos…</div>';
  await hidratarDatosGuardiaDpam();
  inicializarEstadoConocidoDpam();

  UNDO_DPAM.iniciar();
  mostrarPestanaDpam(PESTANAS_DPAM[0].id);
  document.getElementById('btnCerrarSesionDpam').addEventListener('click', cerrarSesion);

  if (SOLO_LECTURA_DPAM) {
    document.getElementById('btnDeshacerDpam').classList.add('oculto');
    document.getElementById('btnRehacerDpam').classList.add('oculto');
  }
}

// ---------- Puntos de restauración (modal) ----------
async function abrirModalRestauracionDpam() {
  document.getElementById('panelLinksDpam').classList.add('oculto');
  const puntos = await listarPuntosRestauracionDpam();
  cerrarModalFormularioDpam();
  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.id = 'modalFormularioDpam';
  modal.innerHTML = `
    <div class="modal-caja ancho">
      <div class="modal-header"><h3>Puntos de restauración — DPAM</h3><button type="button" onclick="cerrarModalFormularioDpam()">✕</button></div>
      <div class="modal-lista">
        ${!SOLO_LECTURA_DPAM ? `<button class="btn-primario" type="button" style="margin-bottom:12px;" onclick="crearPuntoRestauracionDesdeModalDpam()">+ Crear punto de restauración ahora</button>` : ''}
        ${!puntos.length ? '<p style="font-size:13px; color:var(--gris-500);">No hay puntos de restauración guardados todavía.</p>' : ''}
        ${puntos.map(p => `<div style="display:flex; justify-content:space-between; align-items:center; padding:8px 0; border-bottom:1px solid var(--gris-100);">
          <div><strong>${escDpam(p.etiqueta)}</strong><div style="font-size:11.5px; color:var(--gris-500);">${new Date(p.fecha).toLocaleString('es-AR')} — ${escDpam(p.usuario)}</div></div>
          ${!SOLO_LECTURA_DPAM ? `<button class="btn-secundario" type="button" style="padding:2px 8px;" onclick="restaurarPuntoDpam('${p.id}')">Restaurar</button>` : ''}
        </div>`).join('')}
      </div>
      <div class="modal-footer"><button class="btn-secundario" type="button" onclick="cerrarModalFormularioDpam()">Cerrar</button></div>
    </div>`;
  document.body.appendChild(modal);
}
async function crearPuntoRestauracionDesdeModalDpam() {
  const etiqueta = prompt('Nombre para este punto de restauración:', 'Manual');
  if (etiqueta === null) return;
  const ok = await crearPuntoRestauracionDpam(etiqueta);
  if (ok) { alert('Punto de restauración creado.'); abrirModalRestauracionDpam(); }
}
