const API_URL = "https://dummyjson.com/products?limit=0";

let productos = [];
const categoriasRopa = [
    "mens-shirts",
    "womens-dresses",
    "tops",
    "mens-shoes",
    "womens-shoes",
    "womens-bags"
];

let carrito = JSON.parse(localStorage.getItem("carrito")) || [];

const productosContainer = document.getElementById("productos-container");
const carritoContainer = document.getElementById("carrito-container");
const totalCarrito = document.getElementById("total-carrito");

function formatearPrecio(precio) {
    return new Intl.NumberFormat("es-AR", {
        style: "currency",
        currency: "ARS",
        maximumFractionDigits: 0
    }).format(precio * 1000);
}

async function cargarProductos() {
    try {
        const respuesta = await fetch(API_URL);
        const datos = await respuesta.json();

        productos = datos.products.filter(producto =>
    categoriasRopa.includes(producto.category)
);

        mostrarProductos();
        mostrarCarrito();

    } catch (error) {
        productosContainer.innerHTML = "<p>No se pudieron cargar los productos.</p>";
        console.error("Error al cargar productos:", error);
    }
}

function mostrarProductos() {
    productosContainer.innerHTML = "";

    productos.forEach(producto => {
        const tarjeta = document.createElement("article");

        tarjeta.classList.add("producto");

        tarjeta.innerHTML = `
            <img src="${producto.thumbnail}" 
                 alt="${producto.title}">

            <h3>${producto.title}</h3>

             <p>${producto.description}</p>

            <p>Precio: ${formatearPrecio(producto.price)}</p>

            <button onclick="agregarAlCarrito(${producto.id})">
                Agregar al carrito
            </button>
        `;

        productosContainer.appendChild(tarjeta);
    });
}

function agregarAlCarrito(id) {
    const producto = productos.find(producto => producto.id === id);

    const productoEnCarrito = carrito.find(item => item.id === id);

    if (productoEnCarrito) {
        productoEnCarrito.cantidad++;
    } else {
        carrito.push({
            id: producto.id,
            title: producto.title,
            price: producto.price,
            thumbnail: producto.thumbnail,
            cantidad: 1
        });
    }

    guardarCarrito();
    mostrarCarrito();
}

function guardarCarrito() {
    localStorage.setItem("carrito", JSON.stringify(carrito));
}

function mostrarCarrito() {
    carritoContainer.innerHTML = "";

    let total = 0;

    if (carrito.length === 0) {
        carritoContainer.innerHTML = "<p>El carrito está vacío.</p>";
        totalCarrito.textContent = "0";
        return;
    }

    carrito.forEach(producto => {

        const subtotal = producto.price * producto.cantidad;
        total += subtotal;

        const elemento = document.createElement("div");

        elemento.innerHTML = `
            <h3>${producto.title}</h3>

            <p>Precio: ${formatearPrecio(producto.price * 1000)}</p> 

            <p>Cantidad: ${producto.cantidad}</p>

            <p>Subtotal: ${formatearPrecio(subtotal * 1000)}</p>

            <button onclick="agregarAlCarrito(${producto.id})">
                +
            </button>

            <button onclick="quitarDelCarrito(${producto.id})">
                -
            </button>

            <button onclick="eliminarDelCarrito(${producto.id})">
                Eliminar
            </button>
        `;

        carritoContainer.appendChild(elemento);
    });

    totalCarrito.textContent = formatearPrecio(total * 1000);

}

function quitarDelCarrito(id) {
    const producto = carrito.find(item => item.id === id);

    if (producto) {
        producto.cantidad--;

        if (producto.cantidad <= 0) {
            carrito = carrito.filter(item => item.id !== id);
        }
    }

    guardarCarrito();
    mostrarCarrito();
}

function eliminarDelCarrito(id) {
    carrito = carrito.filter(item => item.id !== id);

    guardarCarrito();
    mostrarCarrito();
}

document.getElementById("finalizar-compra").addEventListener("click", function () {

    if (carrito.length === 0) {
        alert("El carrito está vacío.");
        return;
    }

    alert("¡Compra realizada correctamente!");

    carrito = [];

    guardarCarrito();
    mostrarCarrito();
});

cargarProductos();