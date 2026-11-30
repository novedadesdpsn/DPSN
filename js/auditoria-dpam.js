// ============================================================
// AUDITORÍA — DPAM (lee la misma colección "auditoria" de Firestore,
// filtrando por direccion == "DPAM")
// ============================================================

async function obtenerAuditoriaRecienteDpam(limite) {
  if (DEMO_MODE) return [];
  try {
    const snap = await db.collection('auditoria')
      .where('direccion', '==', 'DPAM')
      .orderBy('fechaHora', 'desc')
      .limit(limite || 150)
      .get();
    return snap.docs.map(d => d.data());
  } catch (err) {
    console.error('DPAM: no se pudo leer la auditoría:', err);
    return [];
  }
}

function formatearFechaHoraAuditoriaDpam(ts) {
  if (!ts || !ts.toDate) return '—';
  const d = ts.toDate();
  return d.toLocaleDateString('es-AR') + ' ' + d.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });
}

async function abrirModalAuditoriaDpam() {
  document.getElementById('panelLinksDpam').classList.add('oculto');
  cerrarModalFormularioDpam();
  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.id = 'modalFormularioDpam';
  modal.innerHTML = `
    <div class="modal-caja ancho">
      <div class="modal-header"><h3>Actividad — DPAM</h3><button type="button" onclick="cerrarModalFormularioDpam()">✕</button></div>
      <div class="modal-lista" id="listaAuditoriaDpam"><div class="placeholder-panel">Consultando…</div></div>
      <div class="modal-footer"><button class="btn-secundario" type="button" onclick="cerrarModalFormularioDpam()">Cerrar</button></div>
    </div>`;
  document.body.appendChild(modal);
  const registros = await obtenerAuditoriaRecienteDpam();
  const cont = document.getElementById('listaAuditoriaDpam');
  if (!cont) return;
  if (!registros.length) { cont.innerHTML = '<div class="placeholder-panel">Todavía no hay actividad registrada.</div>'; return; }
  cont.innerHTML = registros.map(r => `
    <div style="padding:8px 0; border-bottom:1px solid var(--gris-100); font-size:12.5px;">
      <div style="display:flex; justify-content:space-between; gap:8px;">
        <strong style="color:var(--azul-marino);">${escDpam(r.usuarioNombre)}</strong>
        <span style="color:var(--gris-500); white-space:nowrap;">${escDpam(formatearFechaHoraAuditoriaDpam(r.fechaHora))}</span>
      </div>
      <div>${escDpam(r.seccionEtiqueta)} — ${escDpam(r.resumen)}</div>
    </div>
  `).join('');
}
