// ========== DATA STORAGE ==========
let clientes = JSON.parse(localStorage.getItem("clientes")) || [];
let empleados = JSON.parse(localStorage.getItem("empleados")) || [];
let ventas = JSON.parse(localStorage.getItem("ventas")) || [];
let carrito = JSON.parse(localStorage.getItem("carrito")) || [];
let session = JSON.parse(localStorage.getItem("session")) || null;

// ADMIN DEFAULT
const admin = { correo: "admin@admin.com", pass: "admin123", rol: "admin", nombre: "Administrador" };

// ========== ALERT FUNCTION ==========
function showAlert(message, type = "success", autoClose = true, duration = 3500) {
  const container = document.getElementById("alertContainer");
  const id = Date.now();

  const alert = `
    <div id="alert-${id}" class="alert alert-${type} alert-dismissible fade show shadow" role="alert">
      ${message}
      <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    </div>
  `;

  container.insertAdjacentHTML("beforeend", alert);

  // Solo cerrar automáticamente si autoClose = true
  if (autoClose) {
    setTimeout(() => {
      const el = document.getElementById(`alert-${id}`);
      if (el) el.remove();
    }, duration);
  }
}


// ========== PRODUCTOS ==========
const productos = [
  { id: 1, nombre: "PlayStation 5", precio: 12999, img: "img/ps5.webp" },
  { id: 2, nombre: "Xbox Series X", precio: 11999, img: "img/xbox.jpg" },
  { id: 3, nombre: "Nintendo Switch OLED", precio: 8999, img: "img/switch.jpg" },
  { id: 4, nombre: "Control Xbox", precio: 1599, img: "img/xboxc.jpg" },
  { id: 5, nombre: "Control PS5", precio: 1699, img: "img/ps5c.webp" },
  { id: 6, nombre: "Steam Deck", precio: 14800, img: "img/stdec.jpg" }
];


// ========== SAVE LOCAL ==========
function save(key, data) { localStorage.setItem(key, JSON.stringify(data)); }


// ========== RENDER PRODUCTOS ==========
function renderProductos() {
  if (!document.getElementById("productList")) return;
  let html = "";
  productos.forEach(p => {
    html += `
      <div class="col-md-4">
        <div class="card mb-4 shadow">
          <img src="${p.img}" class="card-img-top" style="height:250px;object-fit:cover">
          <div class="card-body text-center">
            <h5>${p.nombre}</h5>
            <p class="text-success fw-bold">$${p.precio}</p>
            <button class="btn btn-primary" onclick="addCarrito(${p.id})">Agregar al carrito</button>
          </div>
        </div>
      </div>`;
  });
  document.getElementById("productList").innerHTML = html;
}
renderProductos();


// ========== CARRITO ==========
function addCarrito(id) {
  let p = productos.find(x => x.id === id);

  // Buscar si el producto ya está en el carrito
  let item = carrito.find(x => x.id === id);

  if (item) {
    item.cantidad += 1; // Aumentar cantidad
  } else {
    carrito.push({ ...p, cantidad: 1 }); // Agregar con cantidad 1
  }

  save("carrito", carrito);
  showAlert("Producto agregado ✅");
  renderCarrito();
}

function sumarCantidad(id) {
  let item = carrito.find(p => p.id === id);
  item.cantidad += 1;
  save("carrito", carrito);
  renderCarrito();
}

function restarCantidad(id) {
  let item = carrito.find(p => p.id === id);

  if (item.cantidad > 1) {
    item.cantidad -= 1;
  } else {
    carrito = carrito.filter(p => p.id !== id);
  }

  save("carrito", carrito);
  renderCarrito();
}

function eliminarProducto(id) {
  carrito = carrito.filter(p => p.id !== id);
  save("carrito", carrito);
  renderCarrito();
}


function renderCarrito() {
  if (!document.getElementById("carritoList")) return;

  if (carrito.length === 0) {
    document.getElementById("carritoList").innerHTML = "<h4>Carrito vacío</h4>";
    return;
  }

  let total = 0;

  let html = `<table class="table table-bordered text-center">
    <tr>
      <th>Producto</th>
      <th>Precio</th>
      <th>Cantidad</th>
      <th>Subtotal</th>
      <th>Acciones</th>
    </tr>`;

  carrito.forEach((item, index) => {
    let subtotal = item.precio * item.cantidad;
    total += subtotal;

    html += `<tr>
      <td>${item.nombre}</td>
      <td>$${item.precio}</td>
      <td>${item.cantidad}</td>
      <td>$${subtotal}</td>
      <td>
        <button class="btn btn-success btn-sm" onclick="sumarCantidad(${item.id})">+</button>
        <button class="btn btn-warning btn-sm" onclick="restarCantidad(${item.id})">-</button>
        <button class="btn btn-danger btn-sm" onclick="eliminarProducto(${item.id})">🗑</button>
      </td>
    </tr>`;
  });

  html += `
    <tr>
      <td colspan="3" class="text-end fw-bold">Total:</td>
      <td class="fw-bold">$${total}</td>
      <td></td>
    </tr>
  </table>`;

  document.getElementById("carritoList").innerHTML = html;
}

renderCarrito();


// COMPRA
function finalizarCompra() {
  if (!session) return showAlert("Inicia sesión primero ⚠️", "warning" , true, 5000);

  let total = carrito.reduce((sum, p) => sum + (p.precio * p.cantidad), 0);
  ventas.push({ id: ventas.length + 1, cliente: session.nombre, fecha: new Date().toLocaleString(), total });
  carrito = [];
  save("ventas", ventas);
  save("carrito", carrito);
  showAlert("Compra realizada con éxito ✅", "success", false);
    // Esperar 1.5 segundos antes de recargar
  setTimeout(() => {
    location.reload();
  }, 1500);
}


// ========== LOGIN / REGISTRO ==========
function login() {
  let c = document.getElementById("loginCorreo").value;
  let p = document.getElementById("loginPass").value;

  if (c === admin.correo && p === admin.pass) {
    session = admin;
  } else {
    session = clientes.find(u => u.correo === c && u.pass === p);
  }

  if (!session) return showAlert("Credenciales incorrectas ❌", "danger");

  save("session", session);
  showAlert("Bienvenido " + session.nombre + " 👋", "success", false);

  // Esperar 1.5 segundos antes de recargar
  setTimeout(() => {
    location.reload();
  }, 1500);
}

function registrarCliente() {
  let data = {
    nombre: regNombre.value,
    correo: regCorreo.value,
    telefono: regTel.value,
    direccion: regDir.value,
    pass: regPass.value,
    rol: "cliente"
  };
  clientes.push(data);
  save("clientes", clientes);
  showAlert("Usuario registrado ✅", "success");
}


// LOGOUT
document.getElementById("btnLogout")?.addEventListener("click", () => {
  localStorage.removeItem("session");
  location.reload();
});


// ========== empleados ==========
function registrarEmpleado() {
  let data = {
    id: empleados.length + 1,
    nombre: empNombre.value,
    usuario: empUsuario.value,
    correo: empCorreo.value,
    pass: empPass.value,
  };
  empleados.push(data);
  save("empleados", empleados);
  showAlert("Empleado registrado ✅", "success");
  location.reload();
}

function renderEmpleados() {
  if (!document.getElementById("empleadosTable")) return;
  let html = "";
  empleados.forEach(e => html += `<tr><td>${e.id}</td><td>${e.nombre}</td><td>${e.usuario}</td><td>${e.correo}</td></tr>`);
  document.getElementById("empleadosTable").innerHTML = html;
}
renderEmpleados();


// ========== Ventas ==========
function renderVentas() {
  if (!document.getElementById("ventasTable")) return;
  let html = "";
  ventas.forEach(v => html += `<tr><td>${v.id}</td><td>${v.cliente}</td><td>${v.fecha}</td><td>$${v.total}</td></tr>`);
  document.getElementById("ventasTable").innerHTML = html;
}
renderVentas();


// ========== UI ROLE CONTROL ==========
function renderNavbar() {
  // Si NO hay sesión: ocultar botones admin y logout, mostrar login y registro
  if (!session) {
    document.querySelectorAll(".admin-only").forEach(x => x.style.display = "none");
    document.getElementById("btnLogin")?.classList.remove("d-none");
    document.getElementById("btnRegister")?.classList.remove("d-none");
    document.getElementById("btnLogout")?.classList.add("d-none");
    return;
  }

  // Si hay sesión: mostrar nombre y botón logout
  document.getElementById("userName").innerText = session.nombre;
  document.getElementById("btnLogin").classList.add("d-none");
  document.getElementById("btnRegister").classList.add("d-none");
  document.getElementById("btnLogout").classList.remove("d-none");

  // Si NO es admin, ocultar pestañas admin
  if (session.rol !== "admin") {
    document.querySelectorAll(".admin-only").forEach(x => x.style.display = "none");
  }
}
renderNavbar();

