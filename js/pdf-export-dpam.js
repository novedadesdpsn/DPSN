// ============================================================
// EXPORTACIÓN — DPAM (Vista previa / Exportar PDF, Exportar Excel)
// ============================================================
// Primera versión funcional: un PDF de texto corrido con todas las
// secciones, en el mismo espíritu que el de DPSN pero sin calcar
// su diagramación exacta todavía (eso se afina en una vuelta
// siguiente, una vez que el contenido de cada pestaña esté
// cerrado con la gente de DPAM).

function textoLicenciasParaPdf(doc, y) {
  DAM.categoriasLicencia.forEach(c => {
    const lista = DAM.licencias[c.clave] || [];
    if (!lista.length) return;
    doc.setFont(undefined, 'bold'); doc.text(c.etiqueta, 14, y); y += 5;
    doc.setFont(undefined, 'normal');
    lista.forEach(l => {
      const linea = `${l.jerarquia}  ${l.nombre}  —  Inicia: ${l.inicia}  Vence: ${l.vence}${l.diagnostico ? '  ('+l.diagnostico+')' : ''}`;
      y = agregarLineaPdf(doc, linea, y);
    });
    y += 2;
  });
  return y;
}

function agregarLineaPdf(doc, texto, y, salto) {
  if (y > 280) { doc.addPage(); y = 16; }
  const lineas = doc.splitTextToSize(texto, 180);
  doc.text(lineas, 14, y);
  return y + (lineas.length * 5) + (salto || 0);
}

function generarPdfDpam() {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  let y = 16;

  doc.setFontSize(14); doc.setFont(undefined, 'bold');
  y = agregarLineaPdf(doc, `Novedades DPAM — ${DAM.parte.fecha} (Parte ${DAM.parte.turno})`, y, 4);
  doc.setFontSize(10); doc.setFont(undefined, 'normal');
  y = agregarLineaPdf(doc, `Oficial de Guardia Saliente: ${DAM.guardia.saliente}   |   Oficial de Guardia Entrante: ${DAM.guardia.entrante}`, y, 6);

  doc.setFontSize(12); doc.setFont(undefined, 'bold');
  y = agregarLineaPdf(doc, 'NOVEDADES DE ÍNDOLE AMBIENTAL', y, 2);
  doc.setFontSize(10); doc.setFont(undefined, 'normal');
  DAM.novedadesAmbientales.forEach(n => {
    doc.setFont(undefined, 'bold'); y = agregarLineaPdf(doc, `[${n.origen || ''}] ${n.titulo || ''}`, y);
    doc.setFont(undefined, 'normal');
    if (n.tipoBloque === 'tabla') {
      (n.filas || []).forEach(fila => { y = agregarLineaPdf(doc, fila.join(' | '), y); });
    } else {
      y = agregarLineaPdf(doc, n.contenido || '', y, 3);
    }
  });

  doc.setFontSize(12); doc.setFont(undefined, 'bold');
  y = agregarLineaPdf(doc, 'UNIDADES DEPENDIENTES DPAM', y, 2);
  doc.setFontSize(10); doc.setFont(undefined, 'normal');
  DAM.unidadesDependientes.forEach(u => {
    y = agregarLineaPdf(doc, `${u.unidad} (${u.tipo}) — Condición "${u.condicion}" — ${u.estado}`, y, 2);
  });

  doc.setFontSize(12); doc.setFont(undefined, 'bold');
  y = agregarLineaPdf(doc, 'NOVEDADES DEL PERSONAL', y, 2);
  doc.setFontSize(10); doc.setFont(undefined, 'normal');
  y = textoLicenciasParaPdf(doc, y);

  doc.setFontSize(12); doc.setFont(undefined, 'bold');
  y = agregarLineaPdf(doc, 'COMISIONES', y, 2);
  doc.setFontSize(10); doc.setFont(undefined, 'normal');
  DAM.comisiones.forEach(c => {
    y = agregarLineaPdf(doc, `${c.jerarquia}  ${c.nombre} — ${c.observacion || ''} (${c.inicia || '—'} a ${c.vence || '—'})`, y);
  });
  y += 3;

  doc.setFontSize(12); doc.setFont(undefined, 'bold');
  y = agregarLineaPdf(doc, 'CURSOS Y SEMINARIOS — DICTA', y, 2);
  doc.setFontSize(10); doc.setFont(undefined, 'normal');
  DAM.cursosSeminarios.dicta.forEach(c => { y = agregarLineaPdf(doc, `${c.docente} — ${c.curso} (${c.modalidad}) ${c.inicia}–${c.vence}`, y); });
  y += 2;
  doc.setFontSize(12); doc.setFont(undefined, 'bold');
  y = agregarLineaPdf(doc, 'CURSOS Y SEMINARIOS — ASISTE', y, 2);
  doc.setFontSize(10); doc.setFont(undefined, 'normal');
  DAM.cursosSeminarios.asiste.forEach(a => { y = agregarLineaPdf(doc, `${a.jerarquia}  ${a.nombre} — ${a.curso} (${a.observacion || ''}) ${a.inicia}–${a.vence}`, y); });
  y += 3;

  doc.setFontSize(12); doc.setFont(undefined, 'bold');
  y = agregarLineaPdf(doc, `PARTE DE INSPECCIONES — Designaciones del ${DAM.parteInspecciones.fecha}`, y, 2);
  doc.setFontSize(10); doc.setFont(undefined, 'normal');
  DAM.parteInspecciones.designaciones.forEach(d => {
    y = agregarLineaPdf(doc, `${d.buques.join(' / ')} — ${d.tipo} — Insp.: ${d.inspector} — Ordenanza ${d.ordenanza}`, y);
  });
  y += 3;

  doc.setFontSize(12); doc.setFont(undefined, 'bold');
  y = agregarLineaPdf(doc, `EMPRESAS — NOVEDADES DIARIAS DEB-AL (${DAM.empresasDebAl.fecha}) — Verificados: ${DAM.empresasDebAl.totalVerificados} / Novedades: ${DAM.empresasDebAl.totalNovedades}`, y, 2);
  doc.setFontSize(10); doc.setFont(undefined, 'normal');
  DAM.empresasDebAl.buques.forEach(b => {
    y = agregarLineaPdf(doc, `${b.buque} (${b.bandera}) — Llegada: ${b.fechaLlegada} en ${b.puertoLlegada} — ${b.observacion}`, y);
  });

  return doc;
}

function abrirModalExportarGuardiaDpam(opciones) {
  const vistaPrevia = opciones && opciones.vistaPrevia;
  const doc = generarPdfDpam();
  const blobUrl = doc.output('bloburl');
  if (vistaPrevia) {
    window.open(blobUrl, '_blank');
  } else {
    doc.save(`Novedades DPAM (${DAM.parte.fecha.replace(/\//g, '-')}).pdf`);
  }
}

// ---------- Exportar a Excel (xlsx) — Parte de Inspecciones y Empresas DEB-AL ----------
function exportarInspeccionesDpamExcel() {
  const filas = [['Buque y Matrícula', 'Lugar de Inspección', 'Inspector', 'Ordenanza', 'Tipo de Inspección']];
  DAM.parteInspecciones.designaciones.forEach(d => {
    filas.push([d.buques.join(' / '), d.lugar, d.inspector, d.ordenanza, d.tipo]);
  });
  const ws = XLSX.utils.aoa_to_sheet(filas);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Parte Inspecciones');
  XLSX.writeFile(wb, `Parte de Inspecciones DPAM (${DAM.parteInspecciones.fecha.replace(/\//g, '-')}).xlsx`);
}

function exportarEmpresasDebAlExcel() {
  const filas = [['Fecha llegada', 'Puerto de llegada', 'DEB', 'Buque', 'IMO', 'Bandera', 'Cert. reporte', 'Formulario', 'Observación']];
  DAM.empresasDebAl.buques.forEach(b => {
    filas.push([b.fechaLlegada, b.puertoLlegada, b.deb, b.buque, b.imo, b.bandera, b.certReporte, b.formulario, b.observacion]);
  });
  const ws = XLSX.utils.aoa_to_sheet(filas);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Empresas DEB-AL');
  XLSX.writeFile(wb, `Empresas DEB-AL (${DAM.empresasDebAl.fecha.replace(/\//g, '-')}).xlsx`);
}
