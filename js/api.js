// ============================================================
//  api.js — Configuración central de la API REST
//  SmartBooks · CECAR
// ============================================================

const BASE_URL = "http://localhost:8080"; // 👈 URL base del backend (cambiar para desarrollo local, ej: http://localhost:8080)

// ─────────────────────────────────────────────────────────────
//  ENDPOINTS — Mapeados exactamente según el Swagger
// ─────────────────────────────────────────────────────────────
const API = {
  AUTH: {
    LOGIN: `${BASE_URL}/api/Seguridad/iniciar-sesion`,
    PERFIL: `${BASE_URL}/api/Usuarios/perfil`,
  },
  USUARIOS: {
    LISTAR: `${BASE_URL}/api/Usuarios`,
    CREAR: `${BASE_URL}/api/Usuarios`,
    DETALLE: (id) => `${BASE_URL}/api/Usuarios/${id}`,
    EDITAR: (id) => `${BASE_URL}/api/Usuarios/${id}`,
    ESTADO: (id, activo) => `${BASE_URL}/api/Usuarios/${id}/estado?activo=${activo}`,
  },
  LIBROS: {
    LISTAR: `${BASE_URL}/api/Libros`,
    CREAR: `${BASE_URL}/api/Libros`,
    DETALLE: (id) => `${BASE_URL}/api/Libros/${id}`,
    EDITAR: (id) => `${BASE_URL}/api/Libros/${id}`,
    STOCK: `${BASE_URL}/api/Libros/stock`,
  },
  CLIENTES: {
    LISTAR: `${BASE_URL}/api/Clientes`,
    CREAR: `${BASE_URL}/api/Clientes`,
    DETALLE: (identificacion) => `${BASE_URL}/api/Clientes/${identificacion}`,
    EDITAR: (identificacion) => `${BASE_URL}/api/Clientes/${identificacion}`,
  },
  INGRESOS: {
    LISTAR: `${BASE_URL}/api/Ingresos`,
    CREAR: `${BASE_URL}/api/Ingresos`,
    DETALLE: (id) => `${BASE_URL}/api/Ingresos/${id}`,
  },
  INVENTARIO: {
    STOCK_GENERAL: `${BASE_URL}/api/Inventarios/stock`,
    POR_LOTE: (lote) => `${BASE_URL}/api/Inventarios?lote=${lote}`,
  },
  VENTAS: {
    LISTAR: `${BASE_URL}/api/Ventas`,
    CREAR: `${BASE_URL}/api/Ventas`,
    DETALLE: (id) => `${BASE_URL}/api/Ventas/${id}`,
  },
  LOTES: {
    LISTAR: `${BASE_URL}/api/Lotes`,
    CREAR: `${BASE_URL}/api/Lotes`,
  },
  DASHBOARD: {
    INDICADORES: `${BASE_URL}/api/Dashboard`,
  },
};

// ─────────────────────────────────────────────────────────────
//  FUNCIONES BASE DE SESIÓN Y PORTABILIDAD DE RUTAS
// ─────────────────────────────────────────────────────────────

// Obtener el token guardado en localStorage
function getToken() {
  return localStorage.getItem("token");
}

// Guardar token después del login
function guardarToken(token) {
  localStorage.setItem("token", token);
}

// Borrar token al cerrar sesión
function borrarToken() {
  localStorage.removeItem("token");
  localStorage.removeItem("usuario");
}

// Redirige al login de manera segura y relativa
function redirigirLogin() {
  if (window.location.pathname.includes("/pages/")) {
    window.location.href = "../index.html";
  } else {
    window.location.href = "index.html";
  }
}

// Redirige al dashboard de manera segura y relativa
function redirigirDashboard() {
  if (window.location.pathname.includes("/pages/")) {
    window.location.href = "dashboard.html";
  } else {
    window.location.href = "pages/dashboard.html";
  }
}

// Headers comunes con autenticación JWT
function headersAuth() {
  return {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${getToken()}`,
  };
}

// ─────────────────────────────────────────────────────────────
//  MÉTODOS HTTP DE CONSUMO
// ─────────────────────────────────────────────────────────────

async function apiGet(url, mostrarAlertaError = true) {
  try {
    const res = await fetch(url, {
      method: "GET",
      headers: headersAuth(),
    });

    if (res.status === 401) {
      borrarToken();
      redirigirLogin();
      return null;
    }

    let data;
    try {
      data = await res.json();
    } catch (e) {
      data = null;
    }

    if (!res.ok) {
      let msg = data?.mensaje || data?.message;
      if (!msg && data?.errors) {
        msg = Object.values(data.errors).flat().join(". ");
      }
      throw new Error(msg || "Error al obtener datos");
    }
    return data;
  } catch (error) {
    console.error("Error GET:", url, error.message);
    if (mostrarAlertaError) {
      mostrarError(error.message || "No se pudo cargar la información. Verifica tu conexión.");
    }
    return null;
  }
}

async function apiPost(url, body, mostrarAlertaError = true) {
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: headersAuth(),
      body: JSON.stringify(body),
    });

    if (res.status === 401) {
      borrarToken();
      redirigirLogin();
      return null;
    }

    let data;
    try {
      data = await res.json();
    } catch (e) {
      data = null;
    }

    if (!res.ok) {
      let msg = data?.mensaje || data?.message;
      if (!msg && data?.errors) {
        msg = Object.values(data.errors).flat().join(". ");
      }
      throw new Error(msg || "Error al guardar");
    }
    return data;
  } catch (error) {
    console.error("Error POST:", url, error.message);
    if (mostrarAlertaError) {
      mostrarError(error.message || "Error al procesar la solicitud.");
    }
    return null;
  }
}

async function apiPut(url, body, mostrarAlertaError = true) {
  try {
    const res = await fetch(url, {
      method: "PUT",
      headers: headersAuth(),
      body: JSON.stringify(body),
    });

    if (res.status === 401) {
      borrarToken();
      redirigirLogin();
      return null;
    }

    let data;
    try {
      data = await res.json();
    } catch (e) {
      data = null;
    }

    if (!res.ok) {
      let msg = data?.mensaje || data?.message;
      if (!msg && data?.errors) {
        msg = Object.values(data.errors).flat().join(". ");
      }
      throw new Error(msg || "Error al actualizar");
    }
    return data;
  } catch (error) {
    console.error("Error PUT:", url, error.message);
    if (mostrarAlertaError) {
      mostrarError(error.message || "Error al actualizar.");
    }
    return null;
  }
}

async function apiPatch(url, body = {}, mostrarAlertaError = true) {
  try {
    const res = await fetch(url, {
      method: "PATCH",
      headers: headersAuth(),
      body: JSON.stringify(body),
    });

    if (res.status === 401) {
      borrarToken();
      redirigirLogin();
      return null;
    }

    let data;
    try {
      data = await res.json();
    } catch (e) {
      data = null;
    }

    if (!res.ok) {
      let msg = data?.mensaje || data?.message;
      if (!msg && data?.errors) {
        msg = Object.values(data.errors).flat().join(". ");
      }
      throw new Error(msg || "Error al actualizar estado");
    }
    return data;
  } catch (error) {
    console.error("Error PATCH:", url, error.message);
    if (mostrarAlertaError) {
      mostrarError(error.message || "Error al actualizar estado.");
    }
    return null;
  }
}

// LOGIN — Caso especial (no necesita token previo)
async function apiLogin(email, password) {
  try {
    const res = await fetch(API.AUTH.LOGIN, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.mensaje || data.message || "Credenciales incorrectas");

    guardarToken(data.token);
    localStorage.setItem("usuario", JSON.stringify(data.usuario));
    return data;
  } catch (error) {
    console.error("Error LOGIN:", error.message);
    return { error: error.message };
  }
}

// ─────────────────────────────────────────────────────────────
//  NOTIFICACIONES Y ALERTAS
// ─────────────────────────────────────────────────────────────
function mostrarExito(mensaje) {
  const el = document.getElementById("alerta-exito");
  if (el) {
    el.textContent = mensaje;
    el.style.display = "block";
    setTimeout(() => { el.style.display = "none"; }, 3500);
  }
}

function mostrarError(mensaje) {
  const el = document.getElementById("alerta-error");
  if (el) {
    el.textContent = mensaje;
    el.style.display = "block";
    setTimeout(() => { el.style.display = "none"; }, 4500);
  }
}

// ─────────────────────────────────────────────────────────────
//  GESTIÓN DE SESIÓN
// ─────────────────────────────────────────────────────────────
function getUsuario() {
  const u = localStorage.getItem("usuario");
  return u ? JSON.parse(u) : null;
}

function getRol() {
  const u = getUsuario();
  return u ? u.rol : null; // Retorna "Admin", "Vendedor", etc.
}

function verificarSesion() {
  if (!getToken()) {
    redirigirLogin();
  }
}
