// ============================================================
// DATOS DE EJEMPLO — sirven solo para previsualizar el dashboard.
// Cuando conectemos Firestore, estas estructuras son las mismas
// que va a usar app.js, pero completadas en vivo desde la base.
// ============================================================

const DATOS_EJEMPLO = {

  fechaParte: "03/08/2026 0700 a 04/08/2026 0700",

  // Inspecciones Extraordinarias separadas por bandera. El total
  // diario se cuenta solo (cantidad de items cargados hoy) y el
  // total anual = acumuladoAnualPrevio (lo acumulado hasta ayer)
  // + el total diario de hoy. Nada de esto se tipea a mano.
  inspeccionesExtraordinarias: {
    argentina: {
      acumuladoAnualPrevio: 589,
      porDependencia: {
        "FORM": [
          {
            tipo: "inicial",
            categoria: "cargaPasaje",
            buque: { tipo: "L/M", nombre: "CORINA", matricula: "0467-M", bandera: "ARGENTINA" },
            nota: ""
          },
          {
            tipo: "inicial",
            categoria: "cargaPasaje",
            buque: { tipo: "L/M", nombre: "VAP", matricula: "BOCA0306", bandera: "ARGENTINA" },
            nota: ""
          }
        ],
        "ZARA": [
          {
            tipo: "seguimiento",
            categoria: "porAveria",
            fechaInspMasDetallada: "02/08/2026",
            buque: { tipo: "B/A", nombre: "IRIS", matricula: "01644", bandera: "ARGENTINA" },
            asunto: 'CASO MAS PZDE Nº 22/26 — Inconveniente en máquina',
            deficiencias: [
              { accion: "recodifico", cantidad: 4, codigoAnterior: "17", codigoNuevo: "10" }
            ],
            nota: "Se reemplazó turbo del MMPP (YANMAR 1187), se verificó identificación de salvavidas y chalecos, y se reemplazó extintor de Sala de Máquinas."
          }
        ]
      }
    },
    extranjera: {
      acumuladoAnualPrevio: 0,
      porDependencia: {} // NIL en este parte
    }
  },

  estadoRectorPuerto: {
    porDependencia: {
      "LPLA": [
        {
          tipo: "seguimiento",
          fechaInspMasDetallada: "05/07/2026",
          buque: { tipo: "B/T", nombre: "AYSEN STAR", matricula: "IMO 9419199", bandera: "LIBERIA" },
          deficiencias: [
            { accion: "recodifico", cantidad: 1, codigoAnterior: "99", codigoNuevo: "99" }
          ],
          nota: "Generador/Motor Auxiliar N.º 1 fuera de servicio por mantenimiento. Dispensa de bandera hasta el 21/08/2026. Próx. puerto a confirmar."
        }
      ],
      "SLOR": [
        {
          tipo: "inicial",
          buque: { tipo: "B/M", nombre: "MDS APHRODITE", matricula: "IMO 9480708", bandera: "ISLAS MARSHALL" },
          nota: "Próx. puerto: Brasil."
        }
      ]
    },
    resumen: { buquesIngresadosDiario: 6, buquesIngresadosAnualPrevio: 940, factiblesDiario: 3, inspeccionadosManual: null, factiblesAnualPrevio: 1800, inspeccionadosAnualPrevio: 881 }
  },

  casosMAS: {
    porDependencia: {
      "DIAM": [
        {
          estado: "pendiente",
          titulo: "R/E KOETI",
          asunto: 'CASO MAS PZBP N.º 38/26 – Inconveniente en motor propulsor de babor. R/E "KOETI" (Mat. 2267) B/Paraguay.',
          posicion: "Km 484 M.D.R.P.",
          novedad: "Personal de SCL NAVAL continúa con el montaje del eje de la caja reductora del motor propulsor de babor, sin lograr finalizar los trabajos.",
          caracteristicas: "Eslora 174,20 m; Manga 12 m; Calado 7 pies; Potencia 2.500 HP; Convoy: 4 barcazas con 468,95 TN de carga general.",
          situacion: "FH 141205 el capitán informó que no logró poner en marcha el motor propulsor de babor. Continúan tareas de reparación desde el 15/07. CASO MAS PENDIENTE."
        }
      ],
      "GOYA": [
        {
          estado: "pendiente",
          titulo: "B/T EMPUJE OLIMPO",
          asunto: 'CASO MAS PZPP N.º 20/26 – Inconveniente en motor propulsor banda de estribor. B/T "OLIMPO" (1284-BM) B/Paraguay.',
          posicion: "Km 994 M.D.R.P.",
          novedad: "Se aguarda documentación para recambio de turbocompresor.",
          caracteristicas: "Agencia Marítima: Atalaya Servicios Fluviales.",
          situacion: "FH 030630 informó amarre por inconveniente en motor propulsor de estribor. CASO MAS PENDIENTE."
        }
      ]
    }
  },

  casosSAR: {
    porDependencia: {
      "BBLA": [
        {
          estado: "pendiente",
          numeroCaso: "34/2026",
          subcentroVTS: "KSBB",
          titulo: "Tripulante Enfermo — B/P MISS TIDE",
          nombreBuque: "MISS TIDE",
          matricula: "02439",
          bandera: "ARGENTINA",
          fechaInicio: "03/08/2026",
          fechaCierre: "",
          posicion: "Lat. 41°35'S Long. 058°13'W",
          novedad: "Tripulante estable, con menor dolor. Previsto despegue de PA-40 para aeroevacuación con luz diurna.",
          caracteristicas: "Buque navegando destino Puerto Bahía Blanca, ETA 04/08 0750.",
          situacion: "FH 031310 capitán informó tripulante con dolor en pecho y brazo izquierdo. Diagnóstico presuntivo: dolor precordial. CASO SAR PENDIENTE."
        }
      ],
      "CRIV": [
        {
          estado: "pendiente",
          numeroCaso: "115-26",
          subcentroVTS: "KSCR",
          titulo: "Tripulante Accidentado — B/P SANTIAGO I",
          nombreBuque: "SANTIAGO I",
          matricula: "02280",
          bandera: "ARGENTINA",
          fechaInicio: "03/08/2026",
          fechaCierre: "",
          posicion: "Rumbo a MADR",
          novedad: "Recomendación médica: medicación, vendaje, hielo, reposo y desembarco.",
          caracteristicas: "ETA 04/08 1130.",
          situacion: "FH 032040 capitán informó tripulante con traumatismo en tobillo derecho. CASO SAR PENDIENTE."
        }
      ]
    }
  },

  otros: {
    porDependencia: {
      "DSUD": [
        { tipoBloque: "texto", titulo: "Desmoronamiento en sitio técnico de muelle IP Exolgan", contenido: "Se tomó conocimiento del socavamiento y desmoronamiento del margen del Sitio 0 de la IP Exolgan, afectando el Arco Megaport. No obstruye el canal de navegación. Continúan tareas de izado y traslado de estructuras afectadas." }
      ],
      "SNIC": [
        { tipoBloque: "texto", titulo: "Fisura en forro de casco — B/M KAPADOKYA", contenido: "Fisura de unos 30 cm en banda de babor con egreso de agua de tanque de lastre, sin comprometer estabilidad ni seguridad del buque. Se solicitó inspección ERP especialidad Casco." }
      ]
    },
    // Tabla corta para seguimiento de buques/artefactos con situación
    // particular (a la deriva, varados, hundidos, incendiados, etc.),
    // en reemplazo de ir acumulando un bloque de texto largo por caso.
    casosBuques: {
      titulo: "Buques y Artefactos con Situación Particular",
      filas: [
        { dependencia: "CORR", nombre: 'B/T "A.C.S.A. 158"', matricula: "No inscripto", bandera: "Argentina", caracteristicas: "Buque Tanque (en lastre). Eslora 128,20 m, Manga 20,50 m, Puntal 8,95 m. Propietario: Sociedad Paraguay de Navegación S.A.", fechaInicio: "16/10/2026 14:20", situacion: "Varado en Km 1195 M.I.R.P. (fuera del canal de navegación)", observaciones: "Se notificó al Astillero Gutnisky y se efectuó comunicación con la Fiscalía Federal de Corrientes; labrado de acta. Continúa varado (act. 16/12)." },
        { dependencia: "MPLA", nombre: 'B/P "MELLINO I"', matricula: "0379", bandera: "", caracteristicas: "Hundido en 7ma andana de Terminal II y III, apoyado en lecho marino (prof. aprox. 4 m), escora 75° a banda de estribor. Plan de Hundimiento en trámite (EX-2026-75336248-APN-MPLA#PNA).", fechaInicio: "27/11/2026 06:00 (aprox., verificar mes)", situacion: "Hundido, inactivo. En etapa administrativa (sin iniciar alistamiento)", observaciones: "MPF dispuso la imputación del propietario. Se detectó iridiscencia de hidrocarburos el 10/12; ESMP mantiene recorridas preventivas." },
        { dependencia: "BSAS", nombre: 'B/P "TAE BAEK N.º 75"', matricula: "02364", bandera: "Argentina", caracteristicas: "Buque pesquero, amarrado y sin operar en Dna. \"E\" (arribado 18/11 desde Tandanor).", fechaInicio: "27/11/2026 16:30", situacion: "Foco ígneo contenido y extinguido", observaciones: "Interviene Juzgado Nacional en lo Criminal y Correccional Federal N.º 2. Se secuestró 1 soplete; pendiente resultado de pericias de bomberos." },
        { dependencia: "BVIS", nombre: 'Barcaza "1514"', matricula: "01287", bandera: "Argentina", caracteristicas: "Carga general (en lastre). Eslora 60,00 m, Manga 12,20 m, Calado 1,50 m, Puntal 3,50 m. Propietario: Samuel Gutnisky S.A.", fechaInicio: "15/12/2026 13:00 (aprox., verificar mes)", situacion: "Varada en Km 1068 M.I.R.P. (zona de baja profundidad, fuera del canal)", observaciones: "Avisos a los navegantes emitidos." },
        { dependencia: "BVIS", nombre: 'Barcaza "1270"', matricula: "01616", bandera: "Argentina", caracteristicas: "Tanque (en lastre). Eslora 59,50 m, Manga 10,97 m, Calado 1,50 m, Puntal 3,34 m. Propietario: Alta Comercial y de Transporte S.A.", fechaInicio: "22/11/2026 17:30 (aprox., verificar mes)", situacion: "Varada en Km 1095 M.D.R.P. (fuera del canal de navegación)", observaciones: "Fiscalía Federal de Corrientes Capital notificada; labrado de acta." },
        { dependencia: "BVIS", nombre: 'Bza. "1502" + Artef. Naval "UROZZ"', matricula: "01241 / S/M", bandera: "Argentina", caracteristicas: "Bza.: carga general, Eslora 60,25 m, Manga 11 m, Puntal 3,65 m. Urozz: artefacto naval (constr. 1990), Eslora 107 m, Manga 14,5 m, Puntal 6,7 m. Propietario Bza.: Samuel Gutnisky S.A.I.C.", fechaInicio: "17/11/2026 10:30 (aprox., verificar mes)", situacion: "Ambas varadas y amarradas en forma precaria, Km 1013–1016 M.D.R.P.", observaciones: "Franqueo informado por buques en navegación (R/E \"CAVALIER IV\" y otros)." },
        { dependencia: "ESQU", nombre: 'Barcaza "1521"', matricula: "01272", bandera: "Argentina", caracteristicas: "Eslora 60 m, Manga 12,2 m, Puntal 3,5 m. Propietario: Samuel Gutnisky S.A.I.C.", fechaInicio: "28/10/2026 13:30 (aprox., verificar mes)", situacion: "Varada en Km 628 M.D.R.P.", observaciones: "Investigación penal en curso (Fiscalía Federal Sta. Fe); intimación formal a síndico/propietario; se dispuso la elevación de los informes correspondientes." }
      ]
    }
  },

  // Altura de agua + calados de navegación (ya no es pestaña
  // aparte: se muestra dentro del resumen de Inicio).
  alturaAgua: {
    lecturas: [
      { punto: "Puerto Rosario", fecha: "03/08/2026", altura: "2.97", escala: "C" }
    ],
    calados: [
      { tramo: "San Lorenzo Norte y Centro", referencia: "EP. Bella Vista / Copello Km 452,6", calado: "10.89" },
      { tramo: "San Lorenzo Sur, Rosario y Arroyo Seco", referencia: "Fighiera Km 384", calado: "11.17" }
    ]
  },

  // Dragas operando en jurisdicción. Nombres y días operando
  // tomados de la captura de referencia que compartiste — el
  // resto de columnas se completa cuando tengamos el dato real.
  dragas: [
    { nombre: "B/A DOÑA LU...", dias: 26 },
    { nombre: "Draga NIÑA D...", dias: 4 },
    { nombre: "Draga PANCH...", dias: 4 },
    { nombre: "DASA IGMO...", dias: 4 },
    { nombre: "Draga GLORI...", dias: 43 },
    { nombre: "Draga ALFON...", dias: 5 },
    { nombre: "Draga PANTA", dias: 5 },
    { nombre: "Draga ORTELL...", dias: 5 }
  ],

  buquesDetencion: [
    { numero: 1, dependencia: "PZMN — RAWS", buque: 'B/P "CIUDAD DE NIJAR" (03338)', fecha: "16/04/2026", tipoInsp: "ID", deficiencias: "Cód. 30 (02) / Cód. 17 (02)" },
    { numero: 2, dependencia: "PZDE — DLUJ", buque: 'L/P "MARIA ANGELICA VI" (0402M)', fecha: "20/05/2026", tipoInsp: "ID", deficiencias: "Cód. 30 (10) / Cód. 17 (06)" },
    { numero: 3, dependencia: "PZMN — BBLA", buque: 'L/M "IMPACIENTE" (0783)', fecha: "23/05/2026", tipoInsp: "ID", deficiencias: "Cód. 30 (12) / Cód. 17 (21)" }
  ],

  // Buques con detención con posición geográfica, para el mapa
  // interactivo de Inicio. Se carga con el botón "+ Agregar nuevo"
  // y queda guardado en el navegador (localStorage).
  buquesDetencionMapa: [],

  // Cursos y Comisiones del personal (designación, fechas, modalidad).
  // "tipo" distingue 'curso' de 'comision'; "personal" es una lista
  // de { jerarquia, nombre } (puede haber más de una persona).
  cursos: [
    {
      tipo: 'curso',
      personal: [{ jerarquia: 'Cabo 1.º', nombre: 'Pérez, Juan' }, { jerarquia: 'Suboficial', nombre: 'Gómez, Ana' }],
      nombreCurso: 'Curso de Inspector PSC',
      descripcion: '',
      fechaInicio: '03/11/2026',
      fechaFin: '07/11/2026',
      modalidad: 'presencial',
      lugar: 'Prefectura Zona Río de la Plata'
    },
    {
      tipo: 'comision',
      personal: [{ jerarquia: 'Oficial Principal', nombre: 'Piccoli, Agustín' }],
      nombreCurso: 'Comisión de servicio — Relevamiento Hidrovía',
      descripcion: '',
      fechaInicio: '10/11/2026',
      fechaFin: '12/11/2026',
      modalidad: 'virtual',
      lugar: ''
    }
  ],

  // Oficinas: cada una carga sus propios bloques de texto o tabla,
  // agrupados por nombre de oficina.
  oficinas: {
    documentacion: { tramitesAnalisis: [], certificadosArqueo: [], giradosTNAV: [] },
    controlGestion: { filas: [] },
    divisionNavegacion: { filas: [] },
    sinDefinir1: {},
    registroNacionalBuques: {
      filas: {
        buscarBuque:  { nroOrden: 1,  matr: 0, tran: 0, vent: 0, medJud: 0, cbioMotor: 0, otros: 0 },
        ingresarGde:  { nroOrden: 2,  matr: 0, tran: 0, vent: 0, medJud: 0, cbioMotor: 0, otros: 0 },
        verificar:    { nroOrden: 3,  matr: 0, tran: 0, vent: 0, medJud: 0, cbioMotor: 0, otros: 0 },
        seleccionarRnbuTnav: { nroOrden: 4, matr: 0, tran: 0, vent: 0, medJud: 0, cbioMotor: 0, otros: 0 },
        cargarDatos:  { nroOrden: 5,  matr: 0, tran: 0, vent: 0, medJud: 0, cbioMotor: 0, otros: 0 },
        calificarDocumentacion: { nroOrden: 6, matr: 0, tran: 0, vent: 0, medJud: 0, cbioMotor: 0, otros: 0 },
        generarAsiento: { nroOrden: 7, matr: 0, tran: 0, vent: 0, medJud: 0, cbioMotor: 0, otros: 0 },
        aprobarFolio: { nroOrden: 8,  matr: 0, tran: 0, vent: 0, medJud: 0, cbioMotor: 0, otros: 0 },
        corregirDatosSib: { nroOrden: 10, matr: 0, tran: 0, vent: 0, medJud: 0, cbioMotor: 0, otros: 0 },
        darSalida:    { nroOrden: 11, matr: 0, tran: 0, vent: 0, medJud: 0, cbioMotor: 0, otros: 0 }
      }
    },
    guardiasPasiva: {
      titulo: 'GUARDIAS PASIVA MES DE DICIEMBRE',
      nota: 'Las guardias son de Lunes a Domingo -inclusive- de 1800 hs a 0800 hs',
      filas: [
        { jerarquia: 'OP', nombre: 'FERREYRA FERNANDO ADRIAN', desde: '03/12/2026', hasta: '06/12/2026', telefono: '03794-15691477' },
        { jerarquia: 'OP', nombre: 'CASCO, EVELYN ADELAIDA', desde: '07/12/2026', hasta: '13/12/2026', telefono: '03794-15073397' },
        { jerarquia: 'OP', nombre: 'BORDIGONI, IVANNA LUCIA', desde: '14/12/2026', hasta: '20/12/2026', telefono: '011-1564748004' },
        { jerarquia: 'OP', nombre: 'DA ROSA, PAULA JOHANA', desde: '21/12/2026', hasta: '27/12/2026', telefono: '03757-15515482' },
        { jerarquia: 'OP', nombre: 'BENITEZ, NANCY LORENA', desde: '28/12/2026', hasta: '03/01/2027', telefono: '03757-15670761' }
      ]
    }
  },

  inspeccionesTecnicas: [
    {
      especialidad: "CASCO",
      embarcacion: 'B/M "MAKENITA H" (03347) — Tanque',
      requerimiento: "Verificación de planos (Tr. 101611)",
      lugar: "TANDANOR",
      inspector: "SP DE LA ROSA, CARLOS (MOI DPSN)",
      extranjero: false,
      salida: {}, regreso: {}
    },
    {
      especialidad: "CASCO / MÁQUINAS / ELECTRICIDAD / ARMAMENTO",
      embarcacion: 'B/M "ARGENTINA II" (02456) — Tanque',
      requerimiento: "1° II",
      lugar: "PARAGUAY",
      inspector: "PR RODRIGUEZ, MARCOS",
      extranjero: true,
      salida: { fechaHora: "02/08/2026 06:40", vuelo: "AR1340", destino: "Asunción (PY)" },
      regreso: { fechaHora: "05/08/2026 09:45", vuelo: "AR1341", destino: "Aeroparque (AEP)" }
    }
  ],

  divisionControlGestion: [
    { tipoAuditoria: "S.G.S. (Sistema de Gestión de la Seguridad)", embarcacion: "VALENTINA H (03183)", alcance: "Renovación", lugar: "Asunción (Paraguay)", auditor: "SP LOPEZ, NOELIA MARIEL (DPSN)" }
  ],

  licencias: {
    anual: [
      { jerarquia: "PPCGGE", nombre: "INSAURRALDE, CESAR ADRIAN (SNAV)", inicia: "27/07/2026", vence: "05/08/2026" },
      { jerarquia: "PPCGESMA", nombre: "SOSA, MARIO ALEJANDRO (PRAC)", inicia: "27/07/2026", vence: "05/08/2026" }
    ],
    invernal: [],
    noComputable: [
      { jerarquia: "ATCGOF", nombre: "ROBLEDO, DARIO MAXIMILIANO (TNAV)", inicia: "03/08/2026", vence: "07/08/2026" }
    ],
    atencionFamiliar: [],
    asuntosPersonales: [],
    ordinaria: [],
    nacimientoHijo: [],
    extraccionSangre: [],
    enfermedad: [
      { jerarquia: "CICGOF", nombre: "HERMOSILLA, FÁTIMA MARÍA (RNBU)", diagnostico: "Traumatismo tobillo derecho", inicia: "02/07/2026", vence: "Turno médico 05/08/2026" }
    ],
    estudio: [],
    gravidezSimple: [],
    gravidezMultiple: [],
    lactancia: [],
    ginecomamaria: [],
    tareasAdecuadas: [
      { jerarquia: "PRCPIN", nombre: "ETCHEVERRY, ALFREDO (TNAV) — Diag. IAM c/colocación de stent", inicia: "20/07/2026", vence: "Turno médico 07/08/2026" }
    ],
    fallecimiento1: [],
    fallecimiento2: [],
    fallecimiento3: [],
    matrimonio: [],
    asuntosPrivadosUrgentes: [],
    // Categorías anteriores: ya no se pueden elegir para una licencia nueva, pero se
    // conservan para no perder lo que ya estaba cargado (ver normalizarLicencias()).
    extraordinaria: [
      { jerarquia: "PMCPRSIN", nombre: "CUBISINO, JUAN CARLOS (RPOL)", inicia: "01/03/2026", vence: "31/08/2026" }
    ],
    comisiones: [
      { jerarquia: "ASCGNA", nombre: "LIZONDO, CRISTIAN (RNBU) — Comisión Aguas Blancas", inicia: "10/06/2026", vence: "08/08/2026" }
    ]
  },

  guardia: {
    saliente: [
      { rol: "Jefe de Servicio", nombre: "SP ALBINO, Gisela Marina" },
      { rol: "Ayudante de Guardia", nombre: "AI GONZALEZ, Elvio Hernán" }
    ],
    entrante: [
      { rol: "Jefe de Servicio", nombre: "SP BADARACCO, Arturo Federico" },
      { rol: "Ayudante de Guardia", nombre: "AS SOSA, Javier Albino" }
    ]
  }
};
