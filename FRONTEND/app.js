const API_URL =
  window.location.hostname === "localhost" ||
  window.location.hostname === "127.0.0.1" ||
  window.location.protocol === "file:"
    ? "http://localhost:3000"
    : "https://proyecto-bd-eyhd.onrender.com";

// Elementos del DOM de Productos
const listaProductos = document.getElementById("listaProductos");
const formulario = document.getElementById("formularioProducto");
const productoId = document.getElementById("productoId");
const imagenUrlActualInput = document.getElementById("imagenUrlActual");
const nombreInput = document.getElementById("nombre");
const precioInput = document.getElementById("precio");
const stockInput = document.getElementById("stock");
const imagenArchivoInput = document.getElementById("imagenArchivo");
const contenedorVistaPrevia = document.getElementById("contenedorVistaPrevia");
const vistaPrevia = document.getElementById("vistaPrevia");
const textoVistaPrevia = document.getElementById("textoVistaPrevia");
const btnGuardar = document.getElementById("btnGuardar");
const btnCancelar = document.getElementById("btnCancelar");
const tituloFormulario = document.getElementById("tituloFormulario");

// Elementos del DOM de Contacto
const formContacto = document.getElementById("formularioContacto");
const nombreContactoInput = document.getElementById("nombre");
const correoContactoInput = document.getElementById("correo");
const mensajeContactoInput = document.getElementById("mensaje");
const listaMensajes = document.getElementById("listaMensajes");
const btnConsultarMensajes = document.getElementById("btnConsultarMensajes");

//Guardamos los productos en memoria para cargarlos facilmente al editar

let productosMemoria = [];

//Imagen SVG por defecto cuando un producto aun no tiene imagen subida
const IMAGEN_POR_DEFECTO =
  "data:image/svg+xml;utf-8," +
  encodeURIComponent(`
   <svg xmlns="http://www.w3.org/2000/svg" width="400" height="200" viewBox="0 0 400 280">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#0F172A"/>
          <stop offset="100%" stop-color="#1E3A8A"/>
        </linearGradient>
      </defs>

      <rect width="400" height="280" fill="url(#bg)"/>
      <rect x="135" y="70" width="130" height="90" rx="10" fill="none" stroke="#60a5fa" stroke-width="4" />
      <line x1="175" y1="180" x2="255" y2="180" stroke="#60a5fa" stroke-width="4" stroke-linecap="round"/>
      <line x1="200" y1="160" x2="200" y2="180" stroke="#60a5fa" stroke-width="4" />
      <text x="200" y="220" font-family="Arial, sans-serif" font-size="15" fill="#93c5fd" text-anchor="middle">
        MiTienda Tech - Sin Imagen
      </text>
    </svg>
  `);

// Convertir un archivo seleccionado en <input type="file"> a cadena Base64
function convertirArchivoABase64(archivo) {
  return new Promise((resolve, reject) => {
    const lector = new FileReader();
    lector.onload = () => resolve(lector.result);
    lector.onerror = (error) => reject(error);
    lector.readAsDataURL(archivo);
  });
}

//Mostrar vista previas inmediata cuando el usuario escoge una imagen de su pc
if (imagenArchivoInput) {
  imagenArchivoInput.addEventListener("change", async (e) => {
    const archivo = e.target.files[0];
    if (!archivo) return;

    const base64 = await convertirArchivoABase64(archivo);
    vistaPreviaImagen.src = base64;
    contenedorVistaPrevia.style.display = "flex";
  });
}

// ==========================================
// SECCIÓN DE PRODUCTOS (Lógica anterior)
// ==========================================

async function cargarProductos() {
  if (!listaProductos) return;

  try {
    const respuesta = await fetch(`${API_URL}/productos`);
    const productos = await respuesta.json();
    productosMemoria = Array.isArray(productos) ? productos : [];

    listaProductos.innerHTML = "";

    if (productos.length === 0) {
      listaProductos.innerHTML =
        "<p style='color: #64748b;'>No hay productos registrados.</p>";
      return;
    }

    productosMemoria.forEach((producto) => {
      const elemento = document.createElement("div");
      elemento.classList.add("producto");

      const urlFoto = producto.imagen_url
        ? producto.imagen_url
        : IMAGEN_POR_DEFECTO;

      elemento.innerHTML = `
        <div class="producto-imagen-box">
          <img src="${urlFoto}" alt="${producto.nombre}" class="producto-img" />
        </div>
        <div class="producto-cuerpo">
          <div>
            <h3>${producto.nombre}</h3>
            <p class="producto-precio">Precio: $${producto.precio}</p>
            <p>Stock: ${producto.stock} unidades</p>
          </div>
          <div class="acciones">
            <button class="btn-editar" onclick="cargarEnFormulario(${producto.id})">Editar</button>
            <button class="btn-eliminar" onclick="eliminarProducto(${producto.id})">Eliminar</button>
          </div>
        </div>
      `;

      listaProductos.appendChild(elemento);
    });
  } catch (error) {
    console.error("Error al cargar productos:", error);
  }
}

function cargarEnFormulario(id) {
  if (!productoId) return;
  const producto = productosMemoria.find((p) => p.id === id);
  if (!producto) return;

  productoId.value = producto.id;
  nombreInput.value = producto.nombre;
  precioInput.value = producto.precio;
  stockInput.value = producto.stock;
  imagenUrlActualInput.value = producto.imagen_url || "";
  if (imagenArchivoInput) imagenArchivoInput.value = "";

  if (producto.imagen_url && contenedorVistaPrevia) {
    vistaPreviaImagen.src = producto.imagen_url;
    textoVistaPrevia.textContent =
      "Imagen actual en CLoudinary(elige otra si desea cambiar)";
    contenedorVistaPrevia.style.display = "flex";
  } else if (contenedorVistaPrevia) {
    contenedorVistaPrevia.style.display = "none";
  }

  tituloFormulario.textContent = "Editar Producto";
  btnGuardar.textContent = "Actualizar Producto";
  btnCancelar.style.display = "block";
  nombreInput.focus();
}

// Cancelar edicion y restaurar formulario
function cancelarEdicion() {
  if (!formulario) return;
  formulario.reset();
  productoId.value = "";

  if (imagenUrlActualInput) imagenUrlActualInput.value = "";
  if (contenedorVistaPrevia) contenedorVistaPrevia.style.display = "none";
  tituloFormulario.textContent = "Registrar Producto";
  btnGuardar.textContent = "Guardar Producto";
  btnCancelar.style.display = "none";
}

if (btnCancelar) {
  btnCancelar.addEventListener("click", cancelarEdicion);
}

if (formulario) {
  formulario.addEventListener("submit", async (event) => {
    event.preventDefault();

    const id = productoId.value;
    const nombre = nombreInput.value;
    const precio = precioInput.value;
    const stock = stockInput.value;
    const imagen_url = imagenUrlActualInput ? imagenUrlActualInput.value : null;
    const archivoSeleccionado = imagenArchivoInput?.files[0];

    const textoOriginalBoton = btnGuardar.textContent;

    try {
      btnGuardar.disable = true;
      btnGuardar.textContent = archivoSeleccionado
        ? "Subiendo imagen a Cloudinary..."
        : "Guardando...";

      let imagenBase64 = null;
      if (archivoSeleccionado) {
        imagenBase64 = await convertirArchivoABase64(archivoSeleccionado);
      }

      const respuesta = await fetch(
        id ? `${API_URL}/productos/${id}` : `${API_URL}/productos`,
        {
          method: id ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            nombre,
            precio,
            stock,
            imagen_url,
            imagenBase64,
          }),
        },
      );

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        alert("Aviso: " + (datos.mensaje || "No se pudo guardar el producto."));
      }

      cancelarEdicion();
      cargarProductos();
    } catch (error) {
      console.error("Error al guardar el producto:", error);
      alert("Error de conexion con el servidor.");
    } finally {
      btnGuardar.disabled = false;
      btnGuardar.textContent = textoOriginalBoton;
    }
  });
}

async function eliminarProducto(id) {
  const confirmar = confirm(
    "¿Deseas eliminar este producto de la base de datos?",
  );
  if (!confirmar) return;

  try {
    await fetch(`${API_URL}/productos/${id}`, {
      method: "DELETE",
    });

    if (productoId.value == id) {
      cancelarEdicion();
    }

    cargarProductos();
  } catch (error) {
    console.error("Error al eliminar producto:", error);
  }
}

// ==========================================
// SECCIÓN DE CONTACTO / MENSAJES (Nuevo)
// ==========================================

// 1. Enviar mensaje de contacto (CREATE)
if (formContacto) {
  formContacto.addEventListener("submit", async (e) => {
    e.preventDefault();

    const nuevoMensaje = {
      nombre: document.getElementById("nombre").value,
      correo: document.getElementById("correo").value,
      mensaje: document.getElementById("mensaje").value,
    };

    try {
      const respuesta = await fetch(`${API_URL}/contactos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nuevoMensaje),
      });

      if (respuesta.ok) {
        alert("¡Mensaje de contacto enviado con éxito!");
        formContacto.reset();
        // Si la lista de mensajes está visible en pantalla, la refrescamos automáticamente
        consultarMensajes();
      } else {
        alert("Hubo un error al enviar el mensaje.");
      }
    } catch (error) {
      console.error("Error de red al enviar mensaje:", error);
    }
  });
}

// 2. Consultar todos los mensajes (READ)
async function consultarMensajes() {
  if (!listaMensajes) return;

  try {
    const respuesta = await fetch(`${API_URL}/contactos`);
    const mensajes = await respuesta.json();

    listaMensajes.innerHTML = "";

    if (mensajes.length === 0) {
      listaMensajes.innerHTML =
        "<p style='color: #64748b;'>No hay mensajes registrados.</p>";
      return;
    }

    mensajes.forEach((item) => {
      const elemento = document.createElement("div");
      elemento.classList.add("producto"); // Reutilizamos la clase de estilo de tarjeta

      elemento.innerHTML = `
        <div>
          <h3>${item.nombre}</h3>
          <p class="producto-precio"><strong>Correo:</strong> ${item.correo}</p>
          <p><strong>Mensaje:</strong> ${item.mensaje}</p>
        </div>
        <div class="acciones">
          <button class="btn-eliminar" onclick="eliminarMensaje(${item.id})">Eliminar</button>
        </div>
      `;

      listaMensajes.appendChild(elemento);
    });
  } catch (error) {
    console.error("Error al consultar mensajes:", error);
    listaMensajes.innerHTML =
      "<p style='color: red;'>Error al conectar con el servidor.</p>";
  }
}

// Asociar el evento al botón de consulta en el HTML
if (btnConsultarMensajes) {
  btnConsultarMensajes.addEventListener("click", consultarMensajes);
}

// 3. Eliminar un mensaje (DELETE)
async function eliminarMensaje(id) {
  const confirmar = confirm("¿Deseas eliminar este mensaje?");
  if (!confirmar) return;

  try {
    const respuesta = await fetch(`${API_URL}/contactos/${id}`, {
      method: "DELETE",
    });

    if (respuesta.ok) {
      consultarMensajes(); // Refrescar la lista en pantalla
    } else {
      alert("No se pudo eliminar el mensaje.");
    }
  } catch (error) {
    console.error("Error al eliminar mensaje:", error);
  }
}

// Llamados iniciales según la página en la que nos encontremos
cargarProductos();
