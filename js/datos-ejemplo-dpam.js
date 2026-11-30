// ============================================================
// DATOS DE EJEMPLO — Dirección de Protección Ambiental (DPAM)
// ============================================================
// Primer boceto de estructura de datos, basado en el parte real
// de novedades del 18/11/2026 que compartió Agustín. Sirve para
// ver cómo luce cada pestaña con contenido real mientras se
// termina de definir, junto con la gente de DPAM, qué va en cada
// una y qué se prioriza en la pantalla de inicio.
//
// Todavía es solo de LECTURA (no tiene alta/edición/guardado en
// Firestore): el objetivo de esta primera vuelta es validar el
// diseño y la agrupación de la información, no la carga de datos
// en producción.

const DATOS_EJEMPLO_DPAM = {

  parte: {
    fecha: '18/11/2026',
    turno: 'Mañana',
    guardiaSaliente: 'OP Basualdo D.',
    guardiaEntrante: 'OP Astorga'
  },

  // ---------- Novedades de índole ambiental (bloques de texto libre por origen) ----------
  // Misma estructura de "bloques modulares" (texto/tabla) que Oficinas, para
  // poder agregar/editar/borrar desde el dashboard.
  novedadesAmbientales: [
    {
      tipoBloque: 'texto',
      origen: 'SANT',
      titulo: 'Finalización Audiencia Pública Proyecto "ARGENTINA LNG" (R.N.) — Ref: GFH 172351/NOV/2026, IF-2026-111446238-APN-SANT#PNA',
      contenido: 'Continuando IF-2026-110964114-APN-SANT#PNA de fecha 16/11/2026, el 17/NOV/2026 a las 09:15 h se dio inicio a la segunda jornada de la Audiencia Pública del proyecto "ARGENTINA LNG", en el Gimnasio Municipal "Vuta Mahuida" de Sierra Grande, Río Negro (fuera de jurisdicción). Participaron el Jefe de SANT, el Jefe de la Prefectura Punta Colorada (SP Jorge A. MARTÍNEZ) y el Jefe de ESSA (OP Fabián A. VEGA ÁLVAREZ). Expusieron la consultora "ERM" (estudios de impacto ambiental y social del Complejo Industrial Río Negro y las unidades FLNG) y el GIASEMyC (informe técnico-científico sobre el Golfo San Matías). Manifestación pacífica de UOCRA en el exterior (~100 personas), sin alteraciones al orden público. Siendo las 20:30 h la comitiva SANT/ESSA arribó a San Antonio Oeste, S/N.'
    }
  ],

  agendaDelDia: [
    { tipo: 'Académica', texto: 'Curso "Prevención de la Contaminación por Buques de Navegación Marítima Internacional" — 19/oct al 11/dic, modalidad virtual (PEV ESUP). Docente: SP CARIGLINO.' },
    { tipo: 'Académica', texto: 'Formación Internacional para Intervenciones Policiales contra la Pesca Ilegal (Curso Guardacostas), 4ª edición — módulo 3 a cargo de SP Magalí BOBINAC y SP Jessica CHIARANDINI. 17 y 18/11. Sala de Situación DTRA.' },
    { tipo: 'Académica', texto: 'Invitación en calidad de observador, "ejercicio de simulación" entre National Shipping S.A. y YPF. Oficinas National Shipping, CABA, 10 hs. Participan OP SVEGLIATI y OP BASUALDO D.' },
    { tipo: 'Operativa', texto: 'Inspección empresa Buenos Metales S.A. (Ord. 3/96, autorización transporte de residuos peligrosos), junto a Subsecretaría de Ambiente Nación y Aduana. Área de Promoción El Triángulo, Tortuguitas. Interviene: OP Barrientos. Salida 07:30 hs.' }
  ],

  // ---------- Unidades Dependientes DPAM (flota propia) ----------
  unidadesDependientes: [
    { unidad: 'MVO-1 "DR. BERNARDO HOUSSAY"', tipo: 'Moto Velero Oceanográfico', condicion: 'B', estado: 'Amarrado en muelle SBGC, Puerto de Buenos Aires, apostadero.' },
    { unidad: 'SPA-1 "DR. LELOIR"', tipo: 'Buque', condicion: 'B', estado: '08:00 hs zarpada de MINI a efectos de continuar con campaña de muestreo en reserva de Biosfera del Delta e Isla Martín García.' }
  ],

  // ---------- Licencias (mismas subcategorías que DPSN + Home Office) ----------
  licencias: {
    anual: [
      { jerarquia: 'ATCGOF', dni: '37661260', nombre: 'CARRION BALLESTEROS, ELEONORA', inicia: '18/11/2026', vence: '27/11/2026' },
      { jerarquia: 'CSCXMY', dni: '42111928', nombre: 'CEPEDA, FLORENCIA AGUSTINA', inicia: '11/11/2026', vence: '10/12/2026' }
    ],
    cincoDiasNoRegistrable: [
      { jerarquia: 'SPCPJU', dni: '32032125', nombre: 'BENITEZ, MARIA DE LOS ANGELES', inicia: '16/11/2026', vence: '20/11/2026' },
      { jerarquia: 'SPCPCT', dni: '33366283', nombre: 'SORZOLI, NADIA SOLEDAD', inicia: '16/11/2026', vence: '20/11/2026' },
      { jerarquia: 'OPCPCT', dni: '39458176', nombre: 'SZTEJNBERG, GABRIEL LEANDRO', inicia: '16/11/2026', vence: '20/11/2026' }
    ],
    porEstudio: [
      { jerarquia: 'CICGCM', dni: '41251162', nombre: 'ROLON, NAONI GUADALUPE', inicia: '18/11/2026', vence: '18/11/2026' },
      { jerarquia: 'CICGNA', dni: '39193970', nombre: 'PEREYRA, JORGE EZEQUIEL', inicia: '18/11/2026', vence: '18/11/2026' }
    ],
    medica: [
      { jerarquia: 'OPCPCT', dni: '33709794', nombre: 'IGNACIO, SABRINA', inicia: '30/10/2026', vence: '28/11/2026' },
      { jerarquia: 'AMCGSG', dni: '22646655', nombre: 'MAZZIERI, GUSTAVO JAVIER', inicia: '13/11/2026', vence: '17/11/2026', diagnostico: 'A/C Izquierdo — disrupción de tendón. Turno traumatólogo.' }
    ],
    localFrancoDiario: [
      { jerarquia: 'ATCGOF', dni: '33184452', nombre: 'MORINIGO, PERLA ANDREA', inicia: '18/11/2026', vence: '18/11/2026' },
      { jerarquia: 'CICXMY', dni: '40757344', nombre: 'PAPADOPOLO, ANABELLA MARINA', inicia: '18/11/2026', vence: '18/11/2026' },
      { jerarquia: 'CICXMY', dni: '43917806', nombre: 'SANDOVAL, TATIANA LUCIA', inicia: '18/11/2026', vence: '18/11/2026' }
    ],
    // Home office: va en la pestaña de Licencias, como categoría propia —
    // así lo toman en DPAM (lo cargan como un tipo más de licencia).
    homeOffice: [
      { jerarquia: 'SPCGGE', dni: '35073401', nombre: 'DALPRA, GONZALO EZEQUIEL', inicia: '18/11/2026', vence: '18/11/2026' },
      { jerarquia: 'SPCPCT', dni: '31873344', nombre: 'CARAMELLINO, PAULA', inicia: '18/11/2026', vence: '18/11/2026' },
      { jerarquia: 'OPCPCT', dni: '38832960', nombre: 'MARINO, MELISA DANIELA', inicia: '18/11/2026', vence: '18/11/2026' },
      { jerarquia: 'OXCGIT', dni: '41842530', nombre: 'RAMIREZ, ORIANA CAMILA', inicia: '18/11/2026', vence: '18/11/2026' },
      { jerarquia: 'SPCGGE', dni: '35073401', nombre: 'BALSAMELLO VALDEZ, CARLOS DANIEL', inicia: '18/11/2026', vence: '18/11/2026' },
      { jerarquia: 'ASCGSG', dni: '29534868', nombre: 'BENEGAS, JULIO ARGENTINO', inicia: '18/11/2026', vence: '18/11/2026' },
      { jerarquia: 'CICGOF', dni: '36319262', nombre: 'ROMANO, ROCIO MICAELA', inicia: '18/11/2026', vence: '18/11/2026' },
      { jerarquia: 'CICXMY', dni: '42029561', nombre: 'QUEVEDO, GINA', inicia: '18/11/2026', vence: '18/11/2026' }
    ]
  },

  // Etiquetas y orden de las categorías de licencia (igual criterio que DPSN).
  categoriasLicencia: [
    { clave: 'anual', etiqueta: 'Licencia Anual' },
    { clave: 'cincoDiasNoRegistrable', etiqueta: 'Licencia (5 días no registrable)' },
    { clave: 'porEstudio', etiqueta: 'Licencia por Estudio' },
    { clave: 'medica', etiqueta: 'Licencia Médica', diagnostico: true },
    { clave: 'localFrancoDiario', etiqueta: 'Licencia Local (Franco diario)' },
    { clave: 'homeOffice', etiqueta: 'Home Office' }
  ],

  // ---------- Cursos y Seminarios: separados en Dicta / Asiste ----------
  cursosSeminarios: {
    dicta: [
      { docente: 'SP CARIGLINO', curso: 'Prevención de la Contaminación por Buques de Navegación Marítima Internacional', modalidad: 'Virtual (PEV ESUP)', inicia: '19/10/2026', vence: '11/12/2026' },
      { docente: 'SP Magalí BOBINAC / SP Jessica CHIARANDINI', curso: 'Formación Internacional para Intervenciones Policiales contra la Pesca Ilegal (Guardacostas) — módulo 3', modalidad: 'Presencial, Sala de Situación DTRA', inicia: '17/11/2026', vence: '18/11/2026' }
    ],
    asiste: [
      { jerarquia: 'CSCXMY', dni: '44892014', nombre: 'GIMENEZ, SANTIAGO LUIS', curso: 'Curso Formación Internacional para Intervenciones Policiales contra la Pesca Ilegal', observacion: 'Personal a órdenes de SGEN, designado', inicia: '16/11/2026', vence: '20/11/2026' }
    ]
  },

  // ---------- Comisiones (afectaciones/actividad del personal fuera de tarea habitual) ----------
  comisiones: [
    { jerarquia: 'ATCGNA', dni: '34567120', nombre: 'VALLEJO, ENZO JORGE LEONEL', observacion: 'A/C OSMP (MOBH)', inicia: '27/10/2026', vence: '' },
    { jerarquia: 'CICGSG', dni: '39528650', nombre: 'OLAZAR, AGUSTIN EXEQUIEL', observacion: 'A/C OSMP', inicia: '', vence: '' },
    { jerarquia: 'OPCPCT', dni: '40422820', nombre: 'OTERO, VERONICA AYELEN', observacion: 'Personal que presta servicio en Laboratorio Científico Tecnológico', inicia: '18/11/2026', vence: '18/11/2026' },
    { jerarquia: 'CICGNA', dni: '36957818', nombre: 'ARAUJO, DAIANA ANTONELLA', observacion: 'Visita institucional "Museo del Holocausto de Buenos Aires"', inicia: '18/11/2026', vence: '18/11/2026' },
    { jerarquia: 'CSCGSG', dni: '39270705', nombre: 'CANDIA, JUAN NICOLAS', observacion: 'Visita institucional "Museo del Holocausto de Buenos Aires"', inicia: '18/11/2026', vence: '18/11/2026' }
  ],

  // ---------- Parte de Inspecciones DPAM ----------
  parteInspecciones: {
    fecha: '17/11/2026',
    designaciones: [
      { buques: ['B/M ONA MILAGROS (0518)'], lugar: '—', inspector: 'PR ROJAS (MPLA)', ordenanza: '15/98', tipo: 'Insp. Prev. Cont. HC (Anual.)' },
      { buques: ['B/M LU QING YUAN YU 287 (03169)', 'B/M LU QING YUAN YU 286 (03170)', 'B/M LU QING YUAN YU 276 (0270)'], lugar: 'MPLA', inspector: 'PR ROJAS (MPLA)', ordenanza: '1/86', tipo: 'Insp. Prev. Cont. HC' },
      { buques: ['B/M KIM G (03354)'], lugar: '—', inspector: '—', ordenanza: '3/14', tipo: 'Insp. Prev. Cont. AS (Verif. ETJ)' },
      { buques: ['B/P HU SHUN YU 08 (03263)', 'B/P HU SHUN YU 07 (03260)', 'B/P HU SHUN YU 06 (03263)'], lugar: '—', inspector: '—', ordenanza: '1/86', tipo: 'Insp. Prev. Cont. HC (2A)' },
      { buques: ['B/P VALIENTE I (03213)'], lugar: 'BBLA', inspector: 'SP PEREZ (BBLA)', ordenanza: '15/98', tipo: 'Insp. Prev. Cont. HC' },
      { buques: ['B/P HUYU 961 (03057)', 'B/P HUYU 962 (03056)', 'B/P HUYU 908 (03058)'], lugar: '—', inspector: '—', ordenanza: '1/86', tipo: 'Insp. Prev. Cont. HC (1A)' }
    ]
  },

  // ---------- Empresas — Novedades diarias DEB-AL ----------
  empresasDebAl: {
    fecha: '17/11/2026',
    totalVerificados: 7,
    totalNovedades: 3,
    buques: [
      { fechaLlegada: '17/11/2026 01:00', puertoLlegada: 'Puerto de Zárate', deb: '121586', buque: 'MSC RUTH F', imo: '9212034', bandera: '[LI] Liberia', certReporte: 'No', formulario: 'Sí', observacion: 'Reporte en formato Word' },
      { fechaLlegada: '17/11/2026 06:00', puertoLlegada: 'Sector Antártico', deb: '121371', buque: 'WORLD NAVIGATOR', imo: '9871531', bandera: '[PO] Portugal', certReporte: 'Sí', formulario: 'No', observacion: 'No posee formulario de reporte' },
      { fechaLlegada: '17/11/2026 07:17', puertoLlegada: 'Puerto Ushuaia, AR', deb: '121563', buque: 'OCEAN NOVA', imo: '8913916', bandera: '[BF] Bahamas', certReporte: 'Sí', formulario: 'No', observacion: 'No posee formulario de reporte' }
    ]
  },

  // ---------- Oficinas DPAM: todavía sin definir con la gente de DPAM ----------
  oficinas: [],

  // ---------- Guardia (un solo rol: Oficial de Guardia, no hay Ayudante de Guardia) ----------
  guardia: {
    saliente: 'OP Basualdo D.',
    entrante: 'OP Astorga'
  }
};
