// ============================================================
//  layout.js — Sidebar y topbar reutilizables
//  Se incluye en todas las páginas internas
// ============================================================

// Genera el sidebar según el rol del usuario
function renderSidebar(paginaActiva) {
  const usuario = getUsuario();
  const rol = getRol(); // "Admin", "Vendedor", o "Invitado"

  // Define qué páginas puede ver cada rol
  const esAdmin = rol == 1 || rol === "ADMIN" || rol === "Administrador" || rol === "Admin";
  const esBibliotec = rol == 2 || rol === "BIBLIOTECARIO" || rol === "Bibliotecario" || rol === "Vendedor";
  const esInvitado = rol == 3 || rol === "INVITADO" || rol === "Invitado";

  const items = [
    // { texto, icono, href, rolesQueLoVen }
    { texto: "Dashboard", icono: "🏠", href: "dashboard.html", ver: esAdmin || esBibliotec },
    { texto: "Usuarios", icono: "👤", href: "usuarios.html", ver: esAdmin },
    { texto: "Libros", icono: "📖", href: "libros.html", ver: esAdmin || esBibliotec || esInvitado },
    { texto: "Clientes", icono: "🧑‍🤝‍🧑", href: "clientes.html", ver: esAdmin || esBibliotec },
    { texto: "Ingresos", icono: "📦", href: "ingresos.html", ver: esAdmin || esBibliotec },
    { texto: "Inventario", icono: "🗃", href: "inventario.html", ver: esAdmin || esBibliotec || esInvitado },
    { texto: "Ventas", icono: "🧾", href: "ventas.html", ver: esAdmin || esBibliotec },
    { texto: "Lotes", icono: "🏷", href: "lotes.html", ver: esAdmin || esBibliotec },
  ];

  let htmlItems = "";
  items.forEach(item => {
    if (!item.ver) return; // Ocultar si el rol no tiene acceso
    const activo = paginaActiva === item.href ? "active" : "";
    htmlItems += `<a class="nav-item ${activo}" href="${item.href}">${item.icono} ${item.texto}</a>`;
  });

  return `
    <div class="sidebar">
      <div class="sidebar-logo">
        📚 SmartBooks
        <small>v1.0 — CECAR</small>
      </div>
      <div class="sidebar-nav">
        ${htmlItems}
      </div>
      <div class="sidebar-bottom">
        <a class="nav-item ${paginaActiva === 'perfil.html' ? 'active' : ''}" href="perfil.html">⚙️ Mi Perfil</a>
        <a class="nav-item" href="#" onclick="cerrarSesion()">🚪 Cerrar sesión</a>
      </div>
    </div>
  `;
}

// Genera la barra superior
function renderTopbar(titulo) {
  const usuario = getUsuario();
  const nombreUsuario = usuario?.nombres || usuario?.nombre || "Usuario";
  
  // Traducir el nombre del rol a español para mostrarlo
  let rolNombre = usuario?.rol || "Invitado";
  if (rolNombre === "Admin") rolNombre = "Administrador";
  if (rolNombre === "Vendedor") rolNombre = "Bibliotecario";

  const iniciales = nombreUsuario.split(" ").map(n => n[0]).join("").substring(0, 2).toUpperCase();

  return `
    <div class="topbar">
      <span class="topbar-title">${titulo}</span>
      <div class="topbar-user">
        <span>${nombreUsuario} · <strong style="color: #fff">${rolNombre}</strong></span>
        <div class="avatar">${iniciales}</div>
      </div>
    </div>
  `;
}

// Construye el layout completo de una página
function renderLayout(paginaActiva, tituloBarra, contenidoHtml) {
  // Verificar permisos específicos de ruta antes de pintar nada
  const rol = getRol();
  const esAdmin = rol == 1 || rol === "ADMIN" || rol === "Administrador" || rol === "Admin";
  const esBibliotec = rol == 2 || rol === "BIBLIOTECARIO" || rol === "Bibliotecario" || rol === "Vendedor";
  const esInvitado = rol == 3 || rol === "INVITADO" || rol === "Invitado";

  // Verificar si tiene permiso para estar en esta página
  let tienePermiso = true;
  if (paginaActiva === "dashboard.html" && esInvitado) tienePermiso = false;
  if (paginaActiva === "usuarios.html" && !esAdmin) tienePermiso = false;
  if (paginaActiva === "clientes.html" && esInvitado) tienePermiso = false;
  if (paginaActiva === "ingresos.html" && esInvitado) tienePermiso = false;
  if (paginaActiva === "ventas.html" && esInvitado) tienePermiso = false;
  if (paginaActiva === "lotes.html" && esInvitado) tienePermiso = false;

  if (!tienePermiso) {
    // Redirigir al inicio o a perfil si no tiene permiso
    if (esInvitado) {
      window.location.href = "libros.html";
    } else {
      window.location.href = "perfil.html";
    }
    return;
  }

  document.body.innerHTML = `
    <div class="app">
      ${renderSidebar(paginaActiva)}
      <div class="main">
        ${renderTopbar(tituloBarra)}
        <div class="content">
          <div id="alerta-exito" class="alerta alerta-exito"></div>
          <div id="alerta-error" class="alerta alerta-error"></div>
          ${contenidoHtml}
        </div>
      </div>
    </div>
  `;
}

// Cerrar sesión
function cerrarSesion() {
  borrarToken();
  window.location.href = "../index.html";
}
