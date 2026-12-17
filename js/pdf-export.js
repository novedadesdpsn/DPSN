// ============================================================
// EXPORTACIÓN A PDF — Novedades DPSN
// ============================================================
// Encabezado institucional centrado, títulos de sección centrados,
// texto mixto negrita/normal en la misma línea (para diferenciar
// el título de cada inspección/caso del resto), listas en vez de
// texto corrido, y tablas con encabezados que ajustan su alto
// cuando el texto no entra en una sola línea.
// ============================================================

function fechaHoy() {
  const d = new Date();
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
}

/** La guardia va de las 0700 de un día a las 0700 del siguiente: el parte "pertenece"
 *  al día en que arrancó, no al día en que se hace el export (que suele ser el siguiente,
 *  recién al cerrar la guardia). Se usa para el nombre del PDF principal. */
function fechaInicioParte() {
  const hoy = new Date();
  const ayer = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() - 1);
  const dd = String(ayer.getDate()).padStart(2, '0');
  const mm = String(ayer.getMonth() + 1).padStart(2, '0');
  const yyyy = ayer.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
}

/**
 * Interlineado del PDF, como múltiplo del tamaño de letra.
 * 1.4 equivale al "1,15" de Word (que se mide sobre la altura natural de la fuente).
 * Si se quiere más aire, 1.5 es lo máximo que sigue viéndose prolijo; 1.8 sería el "1,5" de Word (muy espaciado).
 */
const INTERLINEADO_PDF = 1.4;

// Abreviaturas que terminan en punto pero NO cierran una oración (no se capitaliza lo que sigue).
const ABREVIATURAS_SIN_MAYUS = ['próx', 'prox', 'cód', 'cod', 'def', 'mat', 'aprox', 'etc', 'núm', 'num', 'sra', 'fig', 'pág', 'pag', 'art', 'inc', 'ref', 'apdo'];

/** Primera letra en mayúscula al inicio del texto y después de cada punto (seguido o aparte). */
function mayusInicioOracion(texto, tambienAlInicio) {
  const re = tambienAlInicio ? /(^|[.!?]\s+)([a-záéíóúüñ])/g : /([.!?]\s+)([a-záéíóúüñ])/g;
  return String(texto).replace(re, (m, pre, ch, off, str) => {
    if (pre) {
      const antes = str.slice(0, off).match(/([A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9º]+)$/);
      const palabra = antes ? antes[1].toLowerCase() : '';
      if (!palabra || /\d/.test(palabra) || palabra.length <= 2 || ABREVIATURAS_SIN_MAYUS.includes(palabra)) return m;
    }
    return pre + ch.toUpperCase();
  });
}

/** Aplica mayúsculas de oración a los tramos de un párrafo y capitaliza el comienzo del párrafo. */
function prepararRunsMayusculas(runs) {
  const conLetras = (t) => /[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/.test(t);
  const primero = runs.findIndex(r => conLetras(String(r.texto)));
  return runs.map((r, i) => {
    let t = mayusInicioOracion(r.texto, false);
    // Empieza oración: el primer tramo del párrafo, o el que sigue a una etiqueta como "Nota:" o "Novedad:".
    const sigueEtiqueta = i > 0 && /:\s*$/.test(String(runs[i - 1].texto));
    if (i === primero || sigueEtiqueta) t = t.replace(/^(\s*[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ]*)([a-záéíóúüñ])/, (m, pre, ch) => pre + ch.toUpperCase());
    return { ...r, texto: t };
  });
}

const MESES_ES = ['ENERO','FEBRERO','MARZO','ABRIL','MAYO','JUNIO','JULIO','AGOSTO','SEPTIEMBRE','OCTUBRE','NOVIEMBRE','DICIEMBRE'];

/** Fecha del parte con la fecha actual: "14 0700 a 15 0700 de OCTUBRE de 2026" (0700 del día anterior a 0700 de hoy). */
function fechaParteActual() {
  const hoy = new Date();
  const ayer = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() - 1);
  const dd = (d) => String(d.getDate()).padStart(2, '0');
  if (ayer.getMonth() === hoy.getMonth()) {
    return `${dd(ayer)}0700 a ${dd(hoy)}0700 de ${MESES_ES[hoy.getMonth()]} de ${hoy.getFullYear()}`;
  }
  return `${dd(ayer)}0700 de ${MESES_ES[ayer.getMonth()]} a ${dd(hoy)}0700 de ${MESES_ES[hoy.getMonth()]} de ${hoy.getFullYear()}`;
}

function cerrarModalExportar() {
  const m = document.getElementById('modalExportar');
  if (m) m.remove();
}

function abrirModalExportarGenerico(titulo, items, onExportar, textoBoton) {
  cerrarModalExportar();
  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.id = 'modalExportar';
  modal.innerHTML = `
    <div class="modal-caja">
      <div class="modal-header">
        <h3>${esc(titulo)}</h3>
        <button type="button" onclick="cerrarModalExportar()">✕</button>
      </div>
      <div class="modal-todos">
        <input type="checkbox" id="chkTodosExportar">
        <label for="chkTodosExportar">Seleccionar todos los ítems</label>
      </div>
      <div class="modal-lista" id="listaItemsExportar">
        ${items.map(it => `
          <label>
            <input type="checkbox" class="chk-item-exportar" value="${esc(it.id)}" ${it.id === 'oficinas' ? '' : 'checked'}>
            ${esc(it.label)}
          </label>
        `).join('')}
      </div>
      <div class="modal-footer">
        <button class="btn-secundario" type="button" onclick="cerrarModalExportar()">Cancelar</button>
        <button class="btn-primario" type="button" id="btnConfirmarExportar">${esc(textoBoton || 'Exportar PDF')}</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  document.getElementById('chkTodosExportar').addEventListener('change', (e) => {
    document.querySelectorAll('.chk-item-exportar').forEach(chk => chk.checked = e.target.checked);
  });

  document.getElementById('btnConfirmarExportar').addEventListener('click', () => {
    const seleccionados = Array.from(document.querySelectorAll('.chk-item-exportar'))
      .filter(c => c.checked).map(c => c.value);
    if (!seleccionados.length) { alert('Elegí al menos un ítem para exportar.'); return; }
    cerrarModalExportar();
    onExportar(seleccionados);
  });
}

/**
 * Genera el PDF. `secciones` es un array de:
 * { titulo, referencias?, contenido }
 * `contenido.tipo` puede ser: 'lista' | 'inspecciones' | 'casos' | 'tablas' | 'texto'
 *
 * `opciones.vistaPrevia`: true abre el PDF en una pestaña nueva para mirarlo,
 * en vez de descargarlo y mandar una copia a Drive (que además archiva una
 * "foto" del día en el historial — eso es justo lo que una vista previa a
 * mitad de guardia no debería hacer, para no pisar esa foto con datos
 * todavía incompletos).
 */
function generarPDF(nombreArchivo, tituloVisible, subtitulo, secciones, opciones) {
  const vistaPrevia = !!(opciones && opciones.vistaPrevia);
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const margen = 48;
  const anchoPagina = 595;
  const altoPagina = 842;
  const anchoUtil = anchoPagina - margen * 2;
  let y = margen;

  function saltoDePaginaSiHaceFalta(alturaNecesaria) {
    if (y + alturaNecesaria > altoPagina - 46) { doc.addPage(); y = margen; }
  }

  function encabezadoInstitucional() {
    doc.setTextColor(20, 20, 20);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(15);
    doc.text('PREFECTURA NAVAL ARGENTINA', margen, y);
    y += 16;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(13);
    doc.text('Autoridad Marítima', margen, y);
    y += 20;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(15);
    doc.text('DIRECCIÓN DE POLICÍA DE SEGURIDAD DE LA NAVEGACIÓN', anchoPagina / 2, y, { align: 'center' });
    y += 18;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.text(tituloVisible || 'RESUMEN DE NOVEDADES', anchoPagina / 2, y, { align: 'center' });
    y += 15;
    if (subtitulo) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10.5);
      doc.text(subtitulo, anchoPagina / 2, y, { align: 'center' });
      y += 12;
    }
    doc.setDrawColor(60, 60, 60);
    doc.setLineWidth(0.8);
    doc.line(margen, y, anchoPagina - margen, y);
    y += 18;
  }

  function tituloSeccion(texto) {
    saltoDePaginaSiHaceFalta(26);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12.5);
    doc.setTextColor(20, 20, 20);
    doc.text(texto.toUpperCase(), anchoPagina / 2, y, { align: 'center' });
    y += 8;
    doc.setDrawColor(150, 150, 150);
    doc.setLineWidth(0.5);
    doc.line(margen, y, anchoPagina - margen, y);
    y += 14;
  }

  function referenciasSeccion(runs) {
    saltoDePaginaSiHaceFalta(14);
    doc.setTextColor(70, 70, 70);
    y = escribirParrafoMixto(runs, margen, anchoUtil, y, 9, true);
    y += 6;
    doc.setTextColor(20, 20, 20);
  }

  /**
   * Escribe un párrafo con tramos de distinto peso (negrita/normal) que
   * fluyen en la misma línea y se van ajustando con el ancho disponible.
   * runs: [{ texto, negrita }]. Devuelve el nuevo y.
   */
  function escribirParrafoMixto(runs, x, anchoMax, yInicial, tamano, centrado) {
    runs = prepararRunsMayusculas(runs);
    doc.setFontSize(tamano);
    const espacio = doc.getStringUnitWidth(' ') * tamano / doc.internal.scaleFactor;
    const lineas = [[]];
    let anchoLinea = 0;
    runs.forEach(run => {
      doc.setFont('helvetica', run.negrita ? 'bold' : 'normal');
      String(run.texto).split(/\s+/).filter(Boolean).forEach(palabra => {
        const anchoPalabra = doc.getStringUnitWidth(palabra) * tamano / doc.internal.scaleFactor;
        if (anchoLinea + anchoPalabra > anchoMax && anchoLinea > 0) {
          lineas.push([]);
          anchoLinea = 0;
        }
        lineas[lineas.length - 1].push({ texto: palabra, negrita: run.negrita });
        anchoLinea += anchoPalabra + espacio;
      });
    });
    let y2 = yInicial;
    lineas.forEach((linea, idxLinea) => {
      if (y2 + 11 > altoPagina - 46) { doc.addPage(); y2 = margen; }
      const esUltimaLinea = idxLinea === lineas.length - 1;

      // Ancho real de las palabras (sin espacios), para calcular cuánto hay que estirar.
      let anchoPalabrasSolas = 0;
      linea.forEach(w => {
        doc.setFont('helvetica', w.negrita ? 'bold' : 'normal');
        anchoPalabrasSolas += doc.getStringUnitWidth(w.texto) * tamano / doc.internal.scaleFactor;
      });
      const huecos = linea.length - 1;
      const espacioJustificado = centrado ? espacio : ((!esUltimaLinea && huecos > 0)
        ? (anchoMax - anchoPalabrasSolas) / huecos
        : espacio);

      let cx = x;
      if (centrado) cx = x + (anchoMax - (anchoPalabrasSolas + espacio * huecos)) / 2;
      linea.forEach((w, i) => {
        doc.setFont('helvetica', w.negrita ? 'bold' : 'normal');
        doc.text(w.texto, cx, y2);
        cx += doc.getStringUnitWidth(w.texto) * tamano / doc.internal.scaleFactor + (i < linea.length - 1 ? espacioJustificado : 0);
      });
      y2 += tamano * INTERLINEADO_PDF;
    });
    return y2;
  }

  function listaSimple(items) {
    doc.setFontSize(11);
    items.forEach(item => {
      y = escribirParrafoMixto([{ texto: '•', negrita: false }, { texto: item, negrita: false }], margen, anchoUtil - 10, y, 11);
      y += 2;
    });
    y += 6;
  }

  /** Tabla con bordes reales; anchos por columna opcionales (proporciones que suman 1). */
  function tabla(columnas, filas, tituloTabla, anchos, extras) {
    extras = extras || {};
    const tituloFusionado = !!(tituloTabla && extras.tituloDentro);

    if (tituloTabla && !tituloFusionado) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      const lineasTitulo = doc.splitTextToSize(String(tituloTabla), anchoUtil);
      saltoDePaginaSiHaceFalta(14 + (lineasTitulo.length - 1) * 11);
      lineasTitulo.forEach((ln, i) => doc.text(ln, margen, y + i * 11));
      y += lineasTitulo.length * 11 + 4;
    }
    if (!filas.length) {
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(9);
      doc.text('Sin registros.', margen, y);
      y += 16;
      return;
    }

    const props = (anchos && anchos.length === columnas.length) ? anchos : columnas.map(() => 1 / columnas.length);
    const anchosCol = props.map(p => p * anchoUtil);
    const inicios = anchosCol.map((_, i) => anchosCol.slice(0, i).reduce((a, b) => a + b, 0));

    function dibujarFilaTituloFusionado() {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      const lineas = doc.splitTextToSize(String(tituloTabla), anchoUtil - 16);
      const alto = lineas.length * 11 + 9;
      doc.setDrawColor(120, 120, 120);
      doc.setLineWidth(0.5);
      doc.setFillColor(255, 255, 255);
      doc.rect(margen, y, anchoUtil, alto, 'FD');
      doc.setTextColor(20, 20, 20);
      lineas.forEach((ln, i) => doc.text(ln, anchoPagina / 2, y + 14 + i * 11, { align: 'center' }));
      y += alto;
    }

    function dibujarEncabezado() {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      const lineasEnc = columnas.map((col, i) => doc.splitTextToSize(String(col), anchosCol[i] - 8));
      const alto = Math.max(1, ...lineasEnc.map(l => l.length)) * 9 + 8;
      doc.setFillColor(235, 235, 235);
      doc.setDrawColor(120, 120, 120);
      doc.setLineWidth(0.5);
      doc.rect(margen, y, anchoUtil, alto, 'FD');
      doc.setTextColor(20, 20, 20);
      lineasEnc.forEach((lns, i) => {
        if (i > 0) doc.line(margen + inicios[i], y, margen + inicios[i], y + alto);
        lns.forEach((ln, li) => doc.text(ln, margen + inicios[i] + anchosCol[i] / 2, y + 10 + li * 9, { align: 'center' }));
      });
      doc.rect(margen, y, anchoUtil, alto);
      y += alto;
    }

    const altoTituloFusionado = tituloFusionado ? doc.splitTextToSize(String(tituloTabla), anchoUtil - 16).length * 11 + 9 : 0;
    saltoDePaginaSiHaceFalta((extras.banda ? 58 : 40) + altoTituloFusionado);
    if (tituloFusionado) dibujarFilaTituloFusionado();
    if (extras.banda) {
      doc.setFillColor(215, 215, 215);
      doc.setDrawColor(120, 120, 120);
      doc.setLineWidth(0.5);
      doc.rect(margen, y, anchoUtil, 18, 'FD');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(20, 20, 20);
      doc.text(extras.banda, anchoPagina / 2, y + 12, { align: 'center' });
      y += 18;
    }
    dibujarEncabezado();

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    filas.forEach(fila => {
      const lineasCelda = fila.map((celda, i) => doc.splitTextToSize(String(celda), anchosCol[i] - 8));
      const alto = Math.max(1, ...lineasCelda.map(l => l.length)) * 9 + 7;
      if (y + alto > altoPagina - 46) {
        doc.addPage();
        y = margen;
        dibujarEncabezado();
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.5);
      }
      doc.setDrawColor(190, 190, 190);
      doc.rect(margen, y, anchoUtil, alto);
      lineasCelda.forEach((lns, i) => {
        if (i > 0) doc.line(margen + inicios[i], y, margen + inicios[i], y + alto);
        lns.forEach((ln, li) => doc.text(ln, margen + inicios[i] + anchosCol[i] / 2, y + 10 + li * 9, { align: 'center' }));
      });
      y += alto;
    });
    if (extras.pie && extras.pie.length) {
      y += 8;
      doc.setTextColor(20, 20, 20);
      extras.pie.forEach(linea => {
        y = escribirParrafoMixto([{ texto: linea, negrita: false }], margen, anchoUtil, y, 9.5);
        y += 2;
      });
    }
    y += 14;
  }

  function grupoDeficienciaPDF(g, xIndent, listaCodigos) {
    const lista = listaCodigos || CODIGOS_MEDIDAS;
    const cant = g.cantidad || 1;
    const anchoDisp = anchoUtil - (xIndent - margen);

    if (g.accion === 'recodifico') {
      const verbo = cant > 1 ? 'Se recodificaron ' : 'Se recodificó ';
      const cantidadTexto = `${numeroALetras(cant)} (${numeroConDigitos(cant)}) `;
      const codigoAnteriorTexto = `def. Cód. ${g.codigoAnterior} (${descripcionEnLista(g.codigoAnterior, lista)}) `;
      const codigoNuevoTexto = `a Cód. ${g.codigoNuevo} (${descripcionEnLista(g.codigoNuevo, lista)}).`;
      y = escribirParrafoMixto([
        { texto: verbo, negrita: false },
        { texto: cantidadTexto, negrita: true },
        { texto: codigoAnteriorTexto, negrita: false },
        { texto: codigoNuevoTexto, negrita: true }
      ], xIndent, anchoDisp, y, 11);
    } else {
      const esMantiene = g.accion === 'mantiene';
      const verbo = esMantiene
        ? (cant > 1 ? 'Se mantienen ' : 'Se mantiene ')
        : (cant > 1 ? 'Se detectaron ' : 'Se detectó ');
      const cantidadTexto = `${numeroALetras(cant)} (${numeroConDigitos(cant)}) `;
      const codigoTexto = g.codigo2
        ? `def. Cód. ${g.codigo}-${g.codigo2} (${descripcionEnLista(g.codigo, lista)}-${descripcionEnLista(g.codigo2, lista)}).`
        : `def. Cód. ${g.codigo} (${descripcionEnLista(g.codigo, lista)}).`;
      y = escribirParrafoMixto([
        { texto: verbo, negrita: false },
        { texto: cantidadTexto, negrita: true },
        { texto: codigoTexto, negrita: true }
      ], xIndent, anchoDisp, y, 11);
    }

    // Qué se detectó, en lista numerada; la subsanación de cada una va al lado, en negrita.
    const { items: itemsDef, extra: extraSub } = paresDeficiencia(g);
    itemsDef.forEach((it, i) => {
      const runs = [{ texto: `${i + 1})`, negrita: true }, { texto: it.texto, negrita: false }];
      if (it.subsano) runs.push({ texto: subsanoEntreParentesis(it.subsano), negrita: true });
      y = escribirParrafoMixto(runs, xIndent + 10, anchoDisp - 10, y, 11);
    });

    // Subsanación general (no emparejada) — en negrita, aparte.
    const subsano = extraSub.join(' ');
    if (subsano) {
      const m = subsano.match(/^(C[óo]d\.?\s*[\d\/-]+\s*:)\s*([\s\S]*)$/i);
      const runsSub = m
        ? [{ texto: m[1], negrita: true }, { texto: m[2], negrita: false }]
        : [{ texto: subsano, negrita: true }];
      y = escribirParrafoMixto(runsSub, xIndent + 10, anchoDisp - 10, y, 11);
    }
  }

  function grupoInspeccionesPDF(grupo, familia) {
    const deps = Object.keys(grupo.porDependencia);
    if (!deps.length) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(11);
      doc.text('NIL', margen, y);
      y += 16;
      return;
    }
    deps.forEach(dep => {
      saltoDePaginaSiHaceFalta(16);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11.5);
      doc.text(`${dep}:`, margen, y);
      y += 13;

      grupo.porDependencia[dep].forEach(insp => {
        const listaCod = familia === 'psc' ? CODIGOS_MEDIDAS_PSC : CODIGOS_MEDIDAS;
        const marcaDe = (x) => {
          if (familia === 'psc') return x.tipo === 'inicial' ? '(IISD)' : x.tipo === 'detallada' ? '(IICD)' : `(IS de ID Fecha ${x.fechaInspMasDetallada || '—'})`;
          return x.tipo === 'inicial' ? '(II)' : x.tipo === 'detallada' ? '(ID)' : x.tipo === 'averia' ? '(IA)' : `(IS de ID Fecha ${x.fechaInspMasDetallada || '—'})`;
        };
        const esConvoy = insp.categoria === 'convoyesExtr' || insp.categoria === 'convoyArgentino';
        let tituloTexto;
        if (esConvoy) {
          tituloTexto = `${marcaDe(insp)} al ${insp.buque.tipo} "${insp.buque.nombre}" (${insp.buque.matricula}) B/${insp.buque.bandera}.`;
          if (insp.asunto) tituloTexto += ` Motivo ${insp.asunto}.`;
          if (insp.proximoPuerto) tituloTexto += ` Próx. puerto: ${insp.proximoPuerto}.`;
        } else {
          const refIdentif = familia === 'psc' ? 'IMO' : 'Mat.';
          tituloTexto = `${marcaDe(insp)} ${insp.buque.tipo} "${insp.buque.nombre}" (${refIdentif} ${insp.buque.matricula}) B/${insp.buque.bandera}`;
          if (insp.asunto) tituloTexto += `, referente ${insp.asunto}`;
          tituloTexto += '.';
          if (insp.proximoPuerto) tituloTexto += ` Próx. puerto: ${insp.proximoPuerto}.`;
        }

        y = escribirParrafoMixto([{ texto: tituloTexto, negrita: true }], margen + 8, anchoUtil - 8, y, 11);

        if (esConvoy && insp.caracteristicasConvoy) {
          insp.caracteristicasConvoy.split('\n').map(l => l.trim()).filter(Boolean).forEach(l => {
            y = escribirParrafoMixto([{ texto: l, negrita: false }], margen + 8, anchoUtil - 8, y, 11);
          });
          y += 9;
        }

        if (insp.tipo === 'inicial') {
          y = escribirParrafoMixto([{ texto: 'Sin registrar deficiencias.', negrita: false }], margen + 8, anchoUtil - 8, y, 11);
        }
        (insp.deficiencias || []).forEach((g, gi) => { if (gi > 0) y += 9; grupoDeficienciaPDF(g, margen + 8, listaCod); });

        // La nota va debajo de la deficiencia; solo la palabra "Nota:" en negrita.
        if (insp.nota) {
          y = escribirParrafoMixto([{ texto: 'Nota:', negrita: true }, { texto: insp.nota, negrita: false }], margen + 8, anchoUtil - 8, y, 11);
        }

        if (insp.barcazas && insp.barcazas.length) {
          y += 4;
          saltoDePaginaSiHaceFalta(24);
          y = escribirParrafoMixto([{ texto: 'BARCAZAS:', negrita: true }], margen + 8, anchoUtil - 8, y, 11);
          insp.barcazas.forEach(b => {
            let t = `"${b.buque.nombre}" (${b.buque.matricula}) B/${b.buque.bandera}.`;
            if (b.tipo === 'seguimiento') t = `${marcaDe(b)} ${t}`;
            y = escribirParrafoMixto([{ texto: t, negrita: true }], margen + 8, anchoUtil - 8, y, 11);
            if (b.tipo === 'inicial') {
              y = escribirParrafoMixto([{ texto: 'Sin registrar deficiencias.', negrita: false }], margen + 8, anchoUtil - 8, y, 11);
            }
            (b.deficiencias || []).forEach((g, gi) => { if (gi > 0) y += 9; grupoDeficienciaPDF(g, margen + 8, listaCod); });
            if (b.nota) {
              y = escribirParrafoMixto([{ texto: 'Nota:', negrita: true }, { texto: b.nota, negrita: false }], margen + 8, anchoUtil - 8, y, 11);
            }
            y += 4;
          });
        }
        y += 9; // renglón en blanco entre inspecciones
      });
      y += 4;
    });
  }

  function otrosPDF(porDependencia, casosBuques) {
    if (casosBuques && casosBuques.filas && casosBuques.filas.length) {
      const columnas = ['Dep.', 'Nombre', 'Matríc.', 'Bandera', 'Características', 'Fecha inicio', 'Situación', 'Observaciones'];
      const anchos = [0.07, 0.12, 0.10, 0.11, 0.16, 0.11, 0.15, 0.18];
      const filas = casosBuques.filas.map(f => [
        f.dependencia || '—', f.nombre || '—', f.matricula || '—', f.bandera || '—',
        f.caracteristicas || '—', f.fechaInicio || '—', f.situacion || '—', f.observaciones || '—'
      ]);
      tabla(columnas, filas, casosBuques.titulo || 'Buques y Artefactos con Situación Particular', anchos);
      y += 10;
    }
    const deps = Object.keys(porDependencia);
    if (!deps.length) {
      const yaHuboTabla = !!(casosBuques && casosBuques.filas && casosBuques.filas.length);
      if (!yaHuboTabla) {
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(11);
        doc.text('Sin novedades adicionales.', margen, y);
        y += 16;
      }
      return;
    }
    deps.forEach(dep => {
      saltoDePaginaSiHaceFalta(16);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11.5);
      doc.text(`${dep}:`, margen, y);
      y += 13;
      porDependencia[dep].forEach(b => {
        y = escribirParrafoMixto([{ texto: b.titulo, negrita: true }], margen + 8, anchoUtil - 8, y, 11);
        if (b.tipoBloque === 'texto') {
          y = escribirParrafoMixto([{ texto: b.contenido || '', negrita: false }], margen + 8, anchoUtil - 8, y, 11);
        } else {
          y = escribirParrafoMixto([{ texto: '(tabla — ver detalle en el sistema)', negrita: false }], margen + 8, anchoUtil - 8, y, 11);
        }
        y += 8;
      });
      y += 4;
    });
  }

  function guardiaPDF(saliente, entrante) {
    [['GUARDIA SALIENTE:', saliente], ['GUARDIA ENTRANTE:', entrante]].forEach(([titulo, personas]) => {
      saltoDePaginaSiHaceFalta(40);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11.5);
      doc.text(titulo, margen, y);
      y += 13;
      personas.forEach(p => {
        y = escribirParrafoMixto([{ texto: '•', negrita: false }, { texto: `${p.rol}:`, negrita: true }, { texto: p.nombre, negrita: false }], margen + 8, anchoUtil - 8, y, 11);
        y += 2;
      });
      y += 8;
    });
  }

  function casosPDF(bloque, esSAR) {
    const deps = Object.keys(bloque.porDependencia);
    if (!deps.length) {
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(11);
      doc.text('Sin casos cargados.', margen, y);
      y += 16;
      return;
    }
    deps.forEach(dep => {
      saltoDePaginaSiHaceFalta(16);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11.5);
      doc.text(`${dep}:`, margen, y);
      y += 13;

      bloque.porDependencia[dep].forEach(c => {
        const estadoTxt = c.estado === 'pendiente' ? 'PENDIENTE' : 'CERRADO';
        y = escribirParrafoMixto([{ texto: `${tituloCompletoCaso(c, esSAR)} — ${estadoTxt}`, negrita: true }], margen + 8, anchoUtil - 8, y, 11);

        if (esSAR) {
          const runsSar = [
            { texto: 'Inicio:', negrita: true }, { texto: c.fechaInicio || '—', negrita: false }
          ];
          if (c.fechaCierre) { runsSar.push({ texto: '  Cierre:', negrita: true }, { texto: c.fechaCierre, negrita: false }); }
          y = escribirParrafoMixto(runsSar, margen + 8, anchoUtil - 8, y, 10);
        }

        y = escribirParrafoMixto([{ texto: 'Posición:', negrita: true }, { texto: c.posicion || '—', negrita: false }], margen + 8, anchoUtil - 8, y, 11);
        y = escribirParrafoMixto([{ texto: 'Características:', negrita: true }, { texto: c.caracteristicas || '—', negrita: false }], margen + 8, anchoUtil - 8, y, 11);
        y = escribirParrafoMixto([{ texto: 'Novedad:', negrita: true }, { texto: c.novedad || '—', negrita: false }], margen + 8, anchoUtil - 8, y, 11);
        y = escribirParrafoMixto([{ texto: 'Situación:', negrita: true }, { texto: c.situacion || '—', negrita: false }], margen + 8, anchoUtil - 8, y, 11);
        y += 10;
      });
      y += 4;
    });
  }

  encabezadoInstitucional();

  secciones.forEach(sec => {
    if (sec.titulo) tituloSeccion(sec.titulo);
    if (sec.referencias) referenciasSeccion(sec.referencias);

    const c = sec.contenido;
    if (typeof c === 'string') {
      listaSimple(c.split('\n').filter(Boolean));
    } else if (c && c.tipo === 'lista') {
      listaSimple(c.items);
    } else if (c && c.tipo === 'inspecciones') {
      grupoInspeccionesPDF(c.grupo, c.familia);
    } else if (c && c.tipo === 'casos') {
      casosPDF(c.bloque, c.esSAR);
    } else if (c && c.tipo === 'otros') {
      otrosPDF(c.porDependencia, c.casosBuques);
    } else if (c && c.tipo === 'guardia') {
      guardiaPDF(c.saliente, c.entrante);
    } else if (c && c.tipo === 'tablas') {
      c.tablas.forEach(t => tabla(t.columnas, t.filas, t.titulo, t.anchos, { banda: t.banda, pie: t.pie, tituloDentro: t.tituloDentro }));
      if (c.nota) {
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(9);
        doc.setTextColor(90, 90, 90);
        doc.text(c.nota, margen, y);
        doc.setTextColor(20, 20, 20);
        y += 14;
      }
    }
    y += 12;
  });

  const totalPaginas = doc.internal.getNumberOfPages();
  for (let p = 1; p <= totalPaginas; p++) {
    doc.setPage(p);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(140, 140, 140);
    doc.text(`Página ${p} de ${totalPaginas}`, anchoPagina - margen, altoPagina - 24, { align: 'right' });
  }

  if (vistaPrevia) {
    window.open(doc.output('bloburl'), '_blank');
    try { UNDO.aviso('Vista previa generada — no se descargó ni se guardó en Drive ni en el historial.', 3500); } catch (e) { /* no hace falta bloquear por esto */ }
    return;
  }

  doc.save(nombreArchivo);
  guardarCopiaEnDrive(doc, nombreArchivo);
}

/**
 * Manda una copia del PDF ya generado al Apps Script desplegado
 * como Web App, que la guarda en la carpeta de Drive configurada.
 * No bloquea ni condiciona la descarga local: si falla, solo se
 * avisa por consola.
 */
function guardarCopiaEnDrive(doc, nombreArchivo) {
  const avisar = (t, ms) => { try { UNDO.aviso(t, ms); } catch (e) { console.log(t); } };
  if (typeof GUARDADO_EN_DRIVE_ACTIVO === 'undefined' || !GUARDADO_EN_DRIVE_ACTIVO) {
    avisar('PDF descargado. Drive no está configurado (falta integraciones-config.js).');
    return;
  }

  const dataUri = doc.output('datauristring');
  const base64 = dataUri.split(',')[1];
  avisar('Guardando copia en Drive…');

  fetch(APPS_SCRIPT_WEBAPP_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({
      archivoBase64: base64,
      nombreArchivo: nombreArchivo,
      carpetaId: CARPETA_DRIVE_ID
    })
  })
    .then(r => r.json())
    .then(res => {
      if (res.ok) avisar('✓ Copia guardada en Drive (reemplaza la de hoy).');
      else { console.error('Drive:', res.error); avisar('No se pudo guardar en Drive: ' + (res.error || 'error'), 6000); }
    })
    .catch(err => {
      console.error('No se pudo contactar el Apps Script:', err);
      avisar('No se pudo contactar a Drive (revisá URL y permisos "Cualquier usuario").', 6000);
    });
}

/** Lista los PDFs guardados en Drive y los muestra en un modal, con link para abrir cada uno. */
async function abrirModalPDFsArchivados() {
  cerrarModalExportar();
  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.id = 'modalPDFsArchivados';
  modal.innerHTML = `
    <div class="modal-caja">
      <div class="modal-header">
        <h3>PDFs archivados en Drive</h3>
        <button type="button" onclick="document.getElementById('modalPDFsArchivados').remove()">✕</button>
      </div>
      <div class="modal-lista" id="listaPDFsArchivados"><div class="placeholder-panel">Consultando Drive…</div></div>
      <div class="modal-footer">
        <button class="btn-secundario" type="button" onclick="document.getElementById('modalPDFsArchivados').remove()">Cerrar</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  try {
    const resp = await fetch(`${APPS_SCRIPT_WEBAPP_URL}?carpetaId=${encodeURIComponent(CARPETA_DRIVE_ID)}`);
    const datos = await resp.json();
    const cont = document.getElementById('listaPDFsArchivados');
    if (!cont) return; // el usuario ya cerró el modal
    if (!datos.ok) {
      cont.innerHTML = `<div class="placeholder-panel">No se pudo consultar Drive: ${esc(datos.error || '')}</div>`;
      return;
    }
    if (!datos.archivos.length) {
      cont.innerHTML = '<div class="placeholder-panel">Todavía no hay PDFs archivados en la carpeta.</div>';
      return;
    }
    cont.innerHTML = datos.archivos.map(a => `
      <a href="${esc(a.url)}" target="_blank" rel="noopener" style="display:flex; justify-content:space-between; gap:10px; padding:9px 0; border-bottom:1px solid var(--gris-100); font-size:13px; color:var(--azul-medio);">
        <span>${esc(a.nombre)}</span>
        <span style="color:var(--gris-500); font-size:11.5px; white-space:nowrap;">${esc(new Date(a.fecha).toLocaleDateString('es-AR'))}</span>
      </a>
    `).join('');
  } catch (err) {
    const cont = document.getElementById('listaPDFsArchivados');
    if (cont) cont.innerHTML = '<div class="placeholder-panel">No se pudo conectar con Drive. Revisá la configuración en integraciones-config.js.</div>';
  }
}

function textoPlano(html) {
  const d = document.createElement('div');
  d.innerHTML = html || '';
  return d.textContent || d.innerText || '';
}

function referenciasRuns(pares) {
  const runs = [{ texto: 'REFERENCIAS:', negrita: true }];
  pares.forEach(([abrev, desc]) => {
    runs.push({ texto: `(${abrev})`, negrita: true });
    runs.push({ texto: desc, negrita: false });
  });
  return runs;
}

const REFERENCIAS_TEXTO = referenciasRuns([
  ['II', 'Inspección Inicial.'],
  ['ID', 'Inspección Más Detallada.'],
  ['IS', 'Inspección de Seguimiento.']
]);
const REFERENCIAS_PSC_TEXTO = referenciasRuns([
  ['IISD', 'Inspección Inicial Sin Deficiencias.'],
  ['IICD', 'Inspección Inicial Con Deficiencia.'],
  ['IS', 'Inspección de Seguimiento.']
]);

// Orden fijo en el que se arma el PDF, independiente del orden en
// que se tildaron los checkboxes. "inicio" se maneja aparte: su
// resumen va primero y su bloque de altura/calados/guardia al final.
const ORDEN_EXPORTACION = ['insp-extraordinarias', 'insp-psc', 'casos-mas', 'casos-sar', 'otros', 'oficinas', 'buques-detencion', 'insp-tecnicas', 'control-gestion', 'licencias', 'cursos'];

// ---------- Exportar desde Guardias (todo el parte diario) ----------
// `opciones.vistaPrevia`: true es el botón "Vista previa" de la barra —
// arma el mismo PDF con lo cargado hasta ese momento, pero solo para
// mirarlo: no descarga el archivo, no manda copia a Drive (que
// reemplaza la de hoy) y no archiva una foto del día en el historial
// (lo que usan Asistente y Estadísticas). Así se puede revisar cómo
// va quedando el parte a mitad de guardia sin pisar nada de eso con
// datos todavía incompletos — el archivo "real" sigue siendo el que
// se genera con "Exportar PDF" al cerrar la guardia.
function abrirModalExportarGuardia(opciones) {
  const vistaPrevia = !!(opciones && opciones.vistaPrevia === true);

  // "estadisticas" y "asistente" no entran: son herramientas de
  // análisis/búsqueda, no secciones del parte diario que se firma.
  const pestanasExportables = PESTANAS.filter(p => p.id !== 'estadisticas' && p.id !== 'asistente');
  const items = pestanasExportables.map(p => ({ id: p.id, label: p.etiqueta }));
  const tituloModal = vistaPrevia ? 'Vista previa de Novedades DPSN' : 'Exportar Novedades DPSN';
  const textoBoton = vistaPrevia ? 'Generar vista previa' : 'Exportar PDF';

  abrirModalExportarGenerico(tituloModal, items, (seleccionados) => {
    let secciones = [];

    if (seleccionados.includes('inicio')) {
      secciones.push({ titulo: 'Resumen del Parte', contenido: { tipo: 'lista', items: itemsResumenParte() } });
    }

    ORDEN_EXPORTACION.forEach(id => {
      if (!seleccionados.includes(id)) return;
      const generarSecciones = TEXTO_EXPORTACION[id];
      if (!generarSecciones) return;
      secciones = secciones.concat(generarSecciones());
    });

    if (seleccionados.includes('inicio')) {
      secciones.push({ titulo: 'Relevo de Guardia', contenido: contenidoGuardia() });
    }

    generarPDF(`Novedades DPSN ${fechaInicioParte()}.pdf`, 'RESUMEN DE NOVEDADES', fechaParteActual(), secciones, { vistaPrevia });
    if (!vistaPrevia) archivarParteDelDia();
  }, textoBoton);
}
