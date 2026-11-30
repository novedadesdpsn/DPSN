// ============================================================
// MODELO DE ROLES — Novedades DPSN / DPAM
// ============================================================
// Un solo módulo (ya no existe Oficinas). Cada usuario tiene un
// documento en la colección "usuarios" de Firestore:
//
// usuarios/{uid}:
// {
//   nombre: "Apellido, Nombre",
//   jerarquia: "PR",
//   administradorGlobal: true | false,   // Director, jefes de depto/división
//   permisos: { guardias: "admin" | "lector" | null },
//   direcciones: ["DPSN"] | ["DPAM"] | ["DPSN","DPAM"]
// }
//
// administradorGlobal en true implica admin sin importar "permisos".
// "direcciones" controla a cuál(es) de los 2 sistemas puede entrar esta
// persona — ver la verificación en auth.js, iniciarSesion(). Para el
// personal que ya existía antes de esta separación (sin el campo
// cargado todavía), se asume ["DPSN"] por compatibilidad.
// ============================================================

const NivelPermiso = { ADMIN: "admin", LECTOR: "lector", NINGUNO: null };

function obtenerPermiso(usuario) {
  if (!usuario) return null;
  if (usuario.administradorGlobal) return NivelPermiso.ADMIN;
  return (usuario.permisos && usuario.permisos.guardias) || null;
}

function puedeVer(usuario) { return obtenerPermiso(usuario) !== null; }
function puedeEditar(usuario) { return obtenerPermiso(usuario) === NivelPermiso.ADMIN; }

/** A qué dirección(es) puede entrar este usuario. Sin el campo cargado (gente ya existente antes de separar DPSN/DPAM) = solo DPSN, para no dejar a nadie afuera de golpe. */
function direccionesPermitidas(usuario) {
  if (!usuario) return [];
  return Array.isArray(usuario.direcciones) && usuario.direcciones.length ? usuario.direcciones : ["DPSN"];
}

// Usuario de ejemplo para poder previsualizar el sistema sin
// Firebase todavía conectado.
const USUARIO_DEMO = {
  nombre: "Piccoli, Leonardo Agustín",
  jerarquia: "OP",
  administradorGlobal: false,
  permisos: { guardias: "admin" },
  direcciones: ["DPSN"]
};
