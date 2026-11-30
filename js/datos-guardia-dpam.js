// ============================================================
// DATOS DE GUARDIA — DPAM
// ============================================================
// Mismo criterio que js/datos-guardia.js (DPSN), en archivo aparte
// para no tocar nada de lo existente. Colecciones propias de
// Firestore (parteDiarioDpam, historialPartesDpam,
// puntosRestauracionDpam, precargasUsuarioDpam) para que nunca se
// pisen con las de DPSN, incluso si el Director usa ambas.
// ============================================================

const CLAVE_DATOS_GUARDIA_DPAM = 'novedades_dpam_datos_guardia';
const SECCIONES_PERSISTIDAS_DPAM = [
  'parte', 'novedadesAmbientales', 'agendaDelDia', 'unidadesDependientes',
  'licencias', 'cursosSeminarios', 'comisiones', 'parteInspecciones',
  'empresasDebAl', 'oficinas', 'guardia'
];
const COLECCION_PARTE_DIARIO_DPAM = 'parteDiarioDpam';

function persistirDatosGuardiaDpam() {
  const paquete = {};
  SECCIONES_PERSISTIDAS_DPAM.forEach(clave => { paquete[clave] = DAM[clave]; });
  const fotoActual = JSON.stringify(paquete);
  localStorage.setItem(CLAVE_DATOS_GUARDIA_DPAM, fotoActual);
  if (typeof UNDO_DPAM !== 'undefined') UNDO_DPAM.registrar(fotoActual);

  SECCIONES_PERSISTIDAS_DPAM.forEach(clave => registrarAuditoriaDpamSiCambio(clave, DAM[clave]));

  if (DEMO_MODE) return;

  SECCIONES_PERSISTIDAS_DPAM.forEach(clave => {
    db.collection(COLECCION_PARTE_DIARIO_DPAM).doc(clave).set({ valor: DAM[clave] })
      .catch(err => console.error(`DPAM: no se pudo guardar "${clave}" en Firestore:`, err));
  });
}

async function hidratarDatosGuardiaDpam() {
  if (DEMO_MODE) {
    const raw = localStorage.getItem(CLAVE_DATOS_GUARDIA_DPAM);
    if (raw) {
      try {
        const guardado = JSON.parse(raw);
        SECCIONES_PERSISTIDAS_DPAM.forEach(clave => { if (guardado[clave] !== undefined) DAM[clave] = guardado[clave]; });
      } catch (e) { console.error('DPAM: no se pudo leer lo guardado localmente:', e); }
    } else {
      persistirDatosGuardiaDpam();
    }
    await cargarPrecargasPrivadasDpam();
    return;
  }

  await Promise.all(SECCIONES_PERSISTIDAS_DPAM.map(async (clave) => {
    try {
      const doc = await db.collection(COLECCION_PARTE_DIARIO_DPAM).doc(clave).get();
      if (doc.exists && doc.data().valor !== undefined) {
        DAM[clave] = doc.data().valor;
      } else {
        await db.collection(COLECCION_PARTE_DIARIO_DPAM).doc(clave).set({ valor: DAM[clave] });
      }
    } catch (err) {
      console.error(`DPAM: no se pudo leer "${clave}" desde Firestore:`, err);
    }
  }));

  await cargarPrecargasPrivadasDpam();
  activarEscuchaEnVivoDpam();
}

function activarEscuchaEnVivoDpam() {
  SECCIONES_PERSISTIDAS_DPAM.forEach(clave => {
    db.collection(COLECCION_PARTE_DIARIO_DPAM).doc(clave).onSnapshot(doc => {
      if (!doc.exists || doc.data().valor === undefined) return;
      DAM[clave] = doc.data().valor;
      if (typeof UNDO_DPAM !== 'undefined') UNDO_DPAM.reiniciar();
      if (typeof refrescarPestanaActualDpam === 'function') refrescarPestanaActualDpam();
    }, err => console.error(`DPAM: escucha en vivo de "${clave}" interrumpida:`, err));
  });
}

// ---------- Modal genérico de formulario (igual criterio que DPSN) ----------
function cerrarModalFormularioDpam() {
  const m = document.getElementById('modalFormularioDpam');
  if (m) m.remove();
}

function abrirModalFormularioDpam(titulo, campos, valores, onGuardar) {
  cerrarModalFormularioDpam();
  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.id = 'modalFormularioDpam';
  modal.innerHTML = `
    <div class="modal-caja ancho">
      <div class="modal-header">
        <h3>${escDpam(titulo)}</h3>
        <button type="button" onclick="cerrarModalFormularioDpam()">✕</button>
      </div>
      <div class="modal-campos" id="modalCamposContenedorDpam"></div>
      <div class="modal-footer">
        <button class="btn-secundario" type="button" onclick="cerrarModalFormularioDpam()">Cancelar</button>
        <button class="btn-primario" type="button" id="btnGuardarFormularioDpam">Guardar</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  const contenedor = document.getElementById('modalCamposContenedorDpam');
  campos.forEach(c => {
    const valorActual = (valores && valores[c.id] !== undefined) ? valores[c.id] : (c.default || '');
    const div = document.createElement('div');
    div.className = 'campo';
    let controlHtml = '';
    if (c.tipo === 'select') {
      controlHtml = `<select id="campoDpam_${c.id}">${c.opciones.map(o =>
        `<option value="${escDpam(o.valor)}" ${o.valor === valorActual ? 'selected' : ''}>${escDpam(o.etiqueta)}</option>`
      ).join('')}</select>`;
    } else if (c.tipo === 'textarea') {
      controlHtml = `<textarea id="campoDpam_${c.id}">${escDpam(valorActual)}</textarea>`;
    } else {
      controlHtml = `<input type="text" id="campoDpam_${c.id}" value="${escDpam(valorActual)}">`;
    }
    div.innerHTML = `<label>${escDpam(c.label)}</label>` + controlHtml;
    contenedor.appendChild(div);
  });

  document.getElementById('btnGuardarFormularioDpam').addEventListener('click', () => {
    const resultado = {};
    campos.forEach(c => {
      const el = document.getElementById(`campoDpam_${c.id}`);
      resultado[c.id] = el.value.trim();
    });
    cerrarModalFormularioDpam();
    onGuardar(resultado);
  });
}

// ---------- Bloques modulares (texto libre / tabla) — Novedades Ambientales, Unidades Dependientes, Oficinas ----------
function uiAgregarBloqueTextoDpam(seccion, origenLabel) {
  abrirModalFormularioDpam('Agregar bloque de texto', [
    { id: 'origen', label: origenLabel || 'Origen / título del grupo' },
    { id: 'titulo', label: 'Título' },
    { id: 'contenido', label: 'Contenido', tipo: 'textarea' }
  ], {}, (datos) => {
    if (!Array.isArray(DAM[seccion])) DAM[seccion] = [];
    DAM[seccion].push({ tipoBloque: 'texto', origen: datos.origen, titulo: datos.titulo, contenido: datos.contenido });
    persistirDatosGuardiaDpam();
    refrescarPestanaActualDpam();
  });
}

function uiAgregarBloqueTablaDpam(seccion, origenLabel) {
  abrirModalFormularioDpam('Agregar bloque de tabla', [
    { id: 'origen', label: origenLabel || 'Origen / título del grupo' },
    { id: 'titulo', label: 'Título' },
    { id: 'columnas', label: 'Columnas (separadas por coma)', default: 'Concepto, Detalle, Fecha' }
  ], {}, (datos) => {
    const columnas = (datos.columnas || '').split(',').map(c => c.trim()).filter(Boolean);
    if (!Array.isArray(DAM[seccion])) DAM[seccion] = [];
    DAM[seccion].push({ tipoBloque: 'tabla', origen: datos.origen, titulo: datos.titulo, columnas, filas: [columnas.map(() => '')] });
    persistirDatosGuardiaDpam();
    refrescarPestanaActualDpam();
  });
}

function uiEditarBloqueDpam(seccion, indice) {
  const actual = DAM[seccion][indice];
  const campos = actual.tipoBloque === 'texto'
    ? [{ id: 'origen', label: 'Origen / título del grupo' }, { id: 'titulo', label: 'Título' }, { id: 'contenido', label: 'Contenido', tipo: 'textarea' }]
    : [{ id: 'origen', label: 'Origen / título del grupo' }, { id: 'titulo', label: 'Título' }];
  abrirModalFormularioDpam('Editar bloque', campos, actual, (datos) => {
    DAM[seccion][indice] = actual.tipoBloque === 'texto'
      ? { tipoBloque: 'texto', origen: datos.origen, titulo: datos.titulo, contenido: datos.contenido }
      : { ...actual, origen: datos.origen, titulo: datos.titulo };
    persistirDatosGuardiaDpam();
    refrescarPestanaActualDpam();
  });
}

function eliminarBloqueDpam(seccion, indice) {
  if (!confirm('¿Eliminar este bloque?')) return;
  DAM[seccion].splice(indice, 1);
  persistirDatosGuardiaDpam();
  refrescarPestanaActualDpam();
}

function editarCeldaTablaDpam(seccion, indiceBloque, fila, col, valor) {
  DAM[seccion][indiceBloque].filas[fila][col] = valor;
  persistirDatosGuardiaDpam();
}

function uiAgregarFilaTablaDpam(seccion, indiceBloque) {
  const bloque = DAM[seccion][indiceBloque];
  bloque.filas.push(bloque.columnas.map(() => ''));
  persistirDatosGuardiaDpam();
  refrescarPestanaActualDpam();
}

function eliminarFilaTablaDpam(seccion, indiceBloque, fila) {
  DAM[seccion][indiceBloque].filas.splice(fila, 1);
  persistirDatosGuardiaDpam();
  refrescarPestanaActualDpam();
}

// ---------- Precarga (licencias y comisiones) ----------
const CONFIG_PRECARGA_DPAM = {
  licencias: {
    titulo: 'licencia',
    campos: () => [
      { id: 'categoria', label: 'Categoría (ver claves abajo)', default: 'anual' },
      { id: 'jerarquia', label: 'Jerarquía (código 6 letras)' },
      { id: 'nombre', label: 'Apellido y Nombre' },
      { id: 'inicia', label: 'Inicia (DD/MM/AAAA)' },
      { id: 'vence', label: 'Vence (DD/MM/AAAA)' },
      { id: 'diagnostico', label: 'Diagnóstico (solo licencia médica)' }
    ],
    construir: (d) => ({ categoria: d.categoria, jerarquia: d.jerarquia, nombre: d.nombre, inicia: d.inicia, vence: d.vence, diagnostico: d.diagnostico }),
    valores: (p) => p,
    columnas: ['Categoría', 'Jerarquía', 'Apellido y Nombre', 'Inicia', 'Vence'],
    fila: (p) => [p.categoria, p.jerarquia, p.nombre, p.inicia, p.vence],
    confirmar: (p) => {
      if (!DAM.licencias[p.categoria]) DAM.licencias[p.categoria] = [];
      DAM.licencias[p.categoria].push({ jerarquia: p.jerarquia, nombre: p.nombre, inicia: p.inicia, vence: p.vence, diagnostico: p.diagnostico });
    }
  },
  comisiones: {
    titulo: 'comisión',
    campos: () => [
      { id: 'jerarquia', label: 'Jerarquía (código 6 letras)' },
      { id: 'nombre', label: 'Apellido y Nombre' },
      { id: 'observacion', label: 'Observación' },
      { id: 'inicia', label: 'Inicia (DD/MM/AAAA)' },
      { id: 'vence', label: 'Vence (DD/MM/AAAA)' }
    ],
    construir: (d) => ({ jerarquia: d.jerarquia, nombre: d.nombre, observacion: d.observacion, inicia: d.inicia, vence: d.vence }),
    valores: (p) => p,
    columnas: ['Jerarquía', 'Apellido y Nombre', 'Observación', 'Inicia', 'Vence'],
    fila: (p) => [p.jerarquia, p.nombre, p.observacion, p.inicia, p.vence],
    confirmar: (p) => { DAM.comisiones.push({ jerarquia: p.jerarquia, nombre: p.nombre, observacion: p.observacion, inicia: p.inicia, vence: p.vence }); }
  }
};

function claveLocalPrecargasDpam() {
  const u = (typeof obtenerSesion === 'function') ? obtenerSesion() : null;
  return `novedades_dpam_precargas_${u ? (u.uid || u.dni) : 'anon'}`;
}

async function cargarPrecargasPrivadasDpam() {
  if (!DAM.precargas) DAM.precargas = { licencias: [], comisiones: [] };
  const u = (typeof obtenerSesion === 'function') ? obtenerSesion() : null;
  try {
    let guardado = null;
    if (!DEMO_MODE && u && u.uid) {
      const doc = await db.collection('precargasUsuarioDpam').doc(u.uid).get();
      if (doc.exists) guardado = doc.data();
    } else {
      const raw = localStorage.getItem(claveLocalPrecargasDpam());
      if (raw) guardado = JSON.parse(raw);
    }
    if (guardado) {
      ['licencias', 'comisiones'].forEach(k => { DAM.precargas[k] = Array.isArray(guardado[k]) ? guardado[k] : []; });
    }
  } catch (err) { console.error('DPAM: no se pudieron leer las precargas:', err); }
}

function persistirPrecargasDpam() {
  if (!DAM.precargas) DAM.precargas = { licencias: [], comisiones: [] };
  const paquete = { licencias: DAM.precargas.licencias, comisiones: DAM.precargas.comisiones };
  try { localStorage.setItem(claveLocalPrecargasDpam(), JSON.stringify(paquete)); } catch (e) { /* sin caché local */ }
  const u = (typeof obtenerSesion === 'function') ? obtenerSesion() : null;
  if (!DEMO_MODE && u && u.uid) {
    db.collection('precargasUsuarioDpam').doc(u.uid).set(paquete)
      .catch(err => console.error('DPAM: no se pudieron guardar las precargas:', err));
  }
}

function listaPrecargasDpam(tipo) {
  if (!DAM.precargas) DAM.precargas = { licencias: [], comisiones: [] };
  if (!Array.isArray(DAM.precargas[tipo])) DAM.precargas[tipo] = [];
  return DAM.precargas[tipo];
}

function precargasHtmlDpam(tipo) {
  const lista = listaPrecargasDpam(tipo);
  if (!lista.length) return '';
  const cfg = CONFIG_PRECARGA_DPAM[tipo];
  let html = `<div class="tarjeta" style="background:#fff8e6; border:1px dashed #d9a21b; margin-bottom:14px;">
    <h2>Precargadas — pendientes de confirmar <span class="contador">${lista.length}</span></h2>
    <p style="font-size:11.5px; color:var(--gris-700); margin:0 0 8px;">Solo las ves vos con tu usuario. No figuran en el parte hasta que las confirmes.</p>
    <table class="tabla-datos"><thead><tr>${cfg.columnas.map(c => `<th>${escDpam(c)}</th>`).join('')}<th></th></tr></thead><tbody>`;
  lista.forEach((p, i) => {
    const celdas = cfg.fila(p).map(c => `<td>${escDpam(c || '')}</td>`).join('');
    html += `<tr>${celdas}<td style="display:flex; gap:4px; flex-wrap:wrap;">
      <button type="button" class="btn-primario" style="padding:2px 8px;" onclick="confirmarPrecargaDpam('${tipo}',${i})">Confirmar</button>
      <button type="button" class="btn-secundario" style="padding:2px 8px;" onclick="uiEditarPrecargaDpam('${tipo}',${i})">Editar</button>
      <button type="button" class="btn-secundario" style="padding:2px 8px;" onclick="eliminarPrecargaDpam('${tipo}',${i})">✕</button>
    </td></tr>`;
  });
  html += `</tbody></table>`;
  html += `<button type="button" class="btn-primario" style="margin-top:10px;" onclick="confirmarTodasPrecargasDpam('${tipo}')">Confirmar todas (${lista.length})</button>`;
  return html + `</div>`;
}

function uiPrecargarDpam(tipo) {
  const cfg = CONFIG_PRECARGA_DPAM[tipo];
  abrirModalFormularioDpam(`Precargar ${cfg.titulo}`, cfg.campos(), {}, (datos) => {
    listaPrecargasDpam(tipo).push(cfg.construir(datos));
    persistirPrecargasDpam();
    refrescarPestanaActualDpam();
  });
}

function uiEditarPrecargaDpam(tipo, indice) {
  const cfg = CONFIG_PRECARGA_DPAM[tipo];
  const actual = listaPrecargasDpam(tipo)[indice];
  abrirModalFormularioDpam(`Editar precarga — ${cfg.titulo}`, cfg.campos(), cfg.valores(actual), (datos) => {
    listaPrecargasDpam(tipo)[indice] = cfg.construir(datos);
    persistirPrecargasDpam();
    refrescarPestanaActualDpam();
  });
}

function eliminarPrecargaDpam(tipo, indice) {
  if (!confirm('¿Eliminar esta precarga?')) return;
  listaPrecargasDpam(tipo).splice(indice, 1);
  persistirPrecargasDpam();
  refrescarPestanaActualDpam();
}

function confirmarPrecargaDpam(tipo, indice) {
  const lista = listaPrecargasDpam(tipo);
  const p = lista[indice];
  if (!p) return;
  CONFIG_PRECARGA_DPAM[tipo].confirmar(p);
  lista.splice(indice, 1);
  persistirPrecargasDpam();
  persistirDatosGuardiaDpam();
  refrescarPestanaActualDpam();
}

function confirmarTodasPrecargasDpam(tipo) {
  const lista = listaPrecargasDpam(tipo);
  if (!lista.length) return;
  if (!confirm(`¿Confirmar las ${lista.length} precargadas? Pasan al parte de hoy.`)) return;
  lista.forEach(p => CONFIG_PRECARGA_DPAM[tipo].confirmar(p));
  DAM.precargas[tipo] = [];
  persistirPrecargasDpam();
  persistirDatosGuardiaDpam();
  refrescarPestanaActualDpam();
}

// ---------- Deshacer / Rehacer ----------
const UNDO_DPAM = {
  pila: [], rehacerPila: [], base: null, ignorarProximo: false, MAX: 40,

  foto() {
    const paquete = {};
    SECCIONES_PERSISTIDAS_DPAM.forEach(clave => { paquete[clave] = DAM[clave]; });
    return JSON.stringify(paquete);
  },
  reiniciar() { this.base = this.foto(); this.actualizarBoton(); },
  registrar(ahora) {
    if (this.ignorarProximo) { this.ignorarProximo = false; this.base = ahora; this.actualizarBoton(); return; }
    if (this.base === null) { this.base = ahora; return; }
    if (ahora === this.base) return;
    this.pila.push(this.base);
    if (this.pila.length > this.MAX) this.pila.shift();
    this.rehacerPila = [];
    this.base = ahora;
    this.actualizarBoton();
  },
  aplicarFoto(fotoStr) {
    const f = JSON.parse(fotoStr);
    SECCIONES_PERSISTIDAS_DPAM.forEach(clave => { if (f[clave] !== undefined) DAM[clave] = f[clave]; });
    this.ignorarProximo = true;
    persistirDatosGuardiaDpam();
    this.ignorarProximo = false;
    this.base = this.foto();
    if (typeof refrescarPestanaActualDpam === 'function') refrescarPestanaActualDpam();
  },
  hayModalAbierto() { return !!document.getElementById('modalFormularioDpam'); },
  deshacer() {
    if (!this.pila.length || this.hayModalAbierto()) return;
    this.rehacerPila.push(this.foto());
    this.aplicarFoto(this.pila.pop());
    this.actualizarBoton();
    this.aviso('Se deshizo el último cambio.');
  },
  rehacer() {
    if (!this.rehacerPila.length || this.hayModalAbierto()) return;
    this.pila.push(this.foto());
    this.aplicarFoto(this.rehacerPila.pop());
    this.actualizarBoton();
    this.aviso('Se rehizo el cambio.');
  },
  actualizarBoton() {
    const b = document.getElementById('btnDeshacerDpam');
    if (!b) return;
    b.disabled = !this.pila.length;
    b.textContent = this.pila.length ? `↶ Deshacer (${this.pila.length})` : '↶ Deshacer';
    const r = document.getElementById('btnRehacerDpam');
    if (r) {
      r.disabled = !this.rehacerPila.length;
      r.textContent = this.rehacerPila.length ? `↷ Rehacer (${this.rehacerPila.length})` : '↷ Rehacer';
    }
  },
  aviso(texto) {
    const d = document.createElement('div');
    d.textContent = texto;
    d.style.cssText = 'position:fixed; bottom:24px; left:50%; transform:translateX(-50%); background:#0b1626; color:#fff; padding:10px 18px; border-radius:8px; font-size:13px; z-index:300; box-shadow:0 6px 20px rgba(0,0,0,.3);';
    document.body.appendChild(d);
    setTimeout(() => d.remove(), 2200);
  },
  iniciar() {
    const b = document.getElementById('btnDeshacerDpam');
    if (b) b.addEventListener('click', () => this.deshacer());
    const r = document.getElementById('btnRehacerDpam');
    if (r) r.addEventListener('click', () => this.rehacer());
    document.addEventListener('keydown', (e) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      const t = e.target && e.target.tagName;
      if (t === 'INPUT' || t === 'TEXTAREA' || t === 'SELECT') return;
      const k = e.key.toLowerCase();
      if (k === 'z' && !e.shiftKey) { e.preventDefault(); this.deshacer(); }
      else if (k === 'y' || (k === 'z' && e.shiftKey)) { e.preventDefault(); this.rehacer(); }
    });
    this.pila = []; this.rehacerPila = [];
    this.reiniciar();
  }
};

// ---------- Auditoría (reusa la colección existente de Firestore, etiquetada por dirección) ----------
const ETIQUETAS_SECCION_DPAM = {
  parte: 'Parte / Guardia', novedadesAmbientales: 'Novedades Ambientales', agendaDelDia: 'Agenda del día',
  unidadesDependientes: 'Unidades Dependientes', licencias: 'Licencias', cursosSeminarios: 'Cursos / Seminarios',
  comisiones: 'Comisiones', parteInspecciones: 'Parte de Inspecciones', empresasDebAl: 'Empresas / DEB-AL',
  oficinas: 'Oficinas', guardia: 'Guardia'
};
let ESTADO_CONOCIDO_DPAM = {};
function registrarAuditoriaDpamSiCambio(seccion, valorNuevo) {
  const texto = JSON.stringify(valorNuevo);
  if (ESTADO_CONOCIDO_DPAM[seccion] === undefined) { ESTADO_CONOCIDO_DPAM[seccion] = texto; return; }
  if (ESTADO_CONOCIDO_DPAM[seccion] === texto) return;
  ESTADO_CONOCIDO_DPAM[seccion] = texto;
  if (DEMO_MODE) return;
  const u = (typeof obtenerSesion === 'function') ? obtenerSesion() : null;
  if (!u) return;
  db.collection('auditoria').add({
    direccion: 'DPAM',
    seccion,
    seccionEtiqueta: ETIQUETAS_SECCION_DPAM[seccion] || seccion,
    resumen: Array.isArray(valorNuevo) ? `${valorNuevo.length} registro(s)` : 'actualizado',
    usuarioDni: u.dni || '',
    usuarioNombre: u.nombre || u.dni || '',
    fechaHora: firebase.firestore.FieldValue.serverTimestamp()
  }).catch(err => console.error('DPAM: no se pudo registrar auditoría:', err));
}
function inicializarEstadoConocidoDpam() {
  ESTADO_CONOCIDO_DPAM = {};
  SECCIONES_PERSISTIDAS_DPAM.forEach(clave => { ESTADO_CONOCIDO_DPAM[clave] = JSON.stringify(DAM[clave]); });
}

// ---------- Puntos de restauración ----------
async function crearPuntoRestauracionDpam(etiqueta) {
  if (DEMO_MODE) { alert('Los puntos de restauración necesitan el proyecto real de Firebase conectado.'); return; }
  const paquete = {};
  SECCIONES_PERSISTIDAS_DPAM.forEach(clave => { paquete[clave] = DAM[clave]; });
  const u = (typeof obtenerSesion === 'function') ? obtenerSesion() : null;
  try {
    await db.collection('puntosRestauracionDpam').add({
      etiqueta: etiqueta || 'Manual', fecha: new Date().toISOString(),
      usuario: u ? (u.nombre || u.dni) : '—', datos: paquete
    });
    return true;
  } catch (err) { console.error('DPAM: no se pudo crear el punto de restauración:', err); return false; }
}

async function listarPuntosRestauracionDpam() {
  if (DEMO_MODE) return [];
  try {
    const snap = await db.collection('puntosRestauracionDpam').orderBy('fecha', 'desc').limit(30).get();
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  } catch (err) { console.error('DPAM: no se pudieron listar los puntos de restauración:', err); return []; }
}

async function restaurarPuntoDpam(id) {
  if (!confirm('¿Restaurar el parte DPAM a este punto? Se reemplaza lo que hay cargado ahora.')) return;
  try {
    const doc = await db.collection('puntosRestauracionDpam').doc(id).get();
    if (!doc.exists) return;
    const datos = doc.data().datos;
    SECCIONES_PERSISTIDAS_DPAM.forEach(clave => { if (datos[clave] !== undefined) DAM[clave] = datos[clave]; });
    persistirDatosGuardiaDpam();
    refrescarPestanaActualDpam();
    alert('Restaurado.');
  } catch (err) { console.error('DPAM: no se pudo restaurar:', err); }
}
