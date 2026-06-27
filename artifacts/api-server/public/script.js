/* ============================================================
   BOOKVERSE - Sistema de Tienda Virtual de Libros
   ============================================================
   Conceptos de JavaScript implementados:
    1.  Valores, tipos de datos y operadores
    2.  Estructuras de control (if, else, switch, for, while, do-while)
    3.  Funciones (normales, flecha, parámetros, retorno, recursivas, orden superior)
    4.  Objetos
    5.  Arrays
    6.  Métodos de arrays (map, filter, reduce, find, some, every, sort)
    7.  Encapsulamiento mediante clases
    8.  Métodos privados y públicos
    9.  Clases
   10.  Herencia
   11.  Polimorfismo
   12.  Prototipos
   13.  Map de JavaScript
   14.  Manipulación completa del DOM
   15.  Eventos (click, submit, input, keyup, keydown, focus, blur, change, load, scroll)
   16.  Temporizadores (setTimeout, setInterval)
   17.  Propagación de eventos (capturing, bubbling, stopPropagation)
   18.  addEventListener
   19.  Código modular y organizado
   20.  Comentarios en cada sección
   ============================================================ */

/* ============================================================
   SECCIÓN 1 — CONFIGURACIÓN GLOBAL Y CONSTANTES
   Tipos de datos: string, number, boolean, array, object
   ============================================================ */

var IGV_RATE = 0.18;          // number — tasa de IGV
var APP_NAME = "BookVerse";   // string
var VERSION = "1.0.0";        // string
var DEBUG = false;             // boolean

/* Operadores: aritméticos, comparación, lógicos */
var totalLibros = 0;          // se actualiza al cargar
var paginaActual = 1;         // number
var ITEMS_POR_PAGINA = 12;    // number

/* ============================================================
   SECCIÓN 2 — EXTENSIONES DE PROTOTIPOS
   Demuestra el uso del prototype de JavaScript
   ============================================================ */

// Extender Array con método personalizado
Array.prototype.sumaPrecios = function () {
  /* Función recursiva auxiliar para sumar precios */
  var suma = 0;
  for (var i = 0; i < this.length; i++) {
    var item = this[i];
    if (item && typeof item.precio === "number") {
      suma = suma + item.precio;
    }
  }
  return suma;
};

// Extender String con método de capitalización
String.prototype.capitalizar = function () {
  if (this.length === 0) return "";
  return this.charAt(0).toUpperCase() + this.slice(1).toLowerCase();
};

// Extender Number con formato de precio peruano
Number.prototype.toPrecioSoles = function () {
  return "S/ " + this.toFixed(2);
};

/* ============================================================
   SECCIÓN 3 — CLASE BASE: Producto
   Demuestra: clases, encapsulamiento, métodos privados/públicos
   ============================================================ */

/**
 * Clase base abstracta que representa un producto en la tienda.
 * Implementa encapsulamiento con campos simulados-privados.
 */
var Producto = (function () {
  /* Constructor */
  function Producto(id, nombre, precio) {
    /* Campos privados simulados con closure */
    var _id = id;
    var _nombre = nombre;
    var _precio = typeof precio === "number" ? precio : parseFloat(precio) || 0;

    /* Getters públicos */
    Object.defineProperty(this, "id", { get: function () { return _id; }, enumerable: true });
    Object.defineProperty(this, "nombre", { get: function () { return _nombre; }, enumerable: true });
    Object.defineProperty(this, "precio", {
      get: function () { return _precio; },
      set: function (v) {
        /* Validación interna — demuestra setter con lógica */
        if (typeof v === "number" && v >= 0) _precio = v;
      },
      enumerable: true
    });
  }

  /* Método público en prototipo */
  Producto.prototype.calcularPrecioFinal = function () {
    /* Polimorfismo: las subclases sobreescriben este método */
    return this.precio;
  };

  Producto.prototype.toString = function () {
    return this.nombre + " — " + this.calcularPrecioFinal().toPrecioSoles();
  };

  Producto.prototype.tipo = function () {
    return "Producto";
  };

  return Producto;
})();

/* ============================================================
   SECCIÓN 4 — CLASE Libro (hereda de Producto)
   Demuestra: herencia, prototype chain
   ============================================================ */

/**
 * Clase Libro que hereda de Producto.
 * Añade propiedades específicas de libros.
 */
function Libro(config) {
  /* Llamar al constructor padre — herencia */
  Producto.call(this, config.id, config.titulo, config.precio);

  this.autor = config.autor || "Desconocido";
  this.genero = config.genero || "General";
  this.stock = typeof config.stock === "number" ? config.stock : 0;
  this.rating = typeof config.rating === "number" ? config.rating : 0;
  this.descripcion = config.descripcion || "";
  this.paginas = config.paginas || 0;
  this.anio = config.anio || 2024;
  this.colorPortada = config.colorPortada || "#c0392b";
  this.colorTexto = config.colorTexto || "#ffffff";
  this.esNuevo = config.esNuevo || false;
}

/* Establecer cadena de herencia */
Libro.prototype = Object.create(Producto.prototype);
Libro.prototype.constructor = Libro;

/* Método polimórfico sobrescrito */
Libro.prototype.calcularPrecioFinal = function () {
  return this.precio;
};

Libro.prototype.tipo = function () {
  return "Libro";
};

Libro.prototype.estaDisponible = function () {
  return this.stock > 0;
};

Libro.prototype.stockStatus = function () {
  /* Uso de switch — estructura de control */
  switch (true) {
    case (this.stock === 0):
      return { clase: "stock-out", texto: "Agotado" };
    case (this.stock <= 3):
      return { clase: "stock-low", texto: "¡Últimas " + this.stock + " unid.!" };
    case (this.stock <= 10):
      return { clase: "", texto: "Stock: " + this.stock + " unid." };
    default:
      return { clase: "", texto: "Disponible" };
  }
};

/* Generador de SVG para portada del libro */
Libro.prototype.generarPortadaSVG = function () {
  var titulo = this.nombre.length > 22 ? this.nombre.substring(0, 20) + "…" : this.nombre;
  var autor = this.autor.length > 24 ? this.autor.substring(0, 22) + "…" : this.autor;
  var color = this.colorPortada;
  var colorT = this.colorTexto;

  /* Dividir título en líneas si es largo */
  var palabras = titulo.split(" ");
  var lineas = [];
  var lineaActual = "";
  for (var w = 0; w < palabras.length; w++) {
    if ((lineaActual + " " + palabras[w]).trim().length <= 14) {
      lineaActual = (lineaActual + " " + palabras[w]).trim();
    } else {
      if (lineaActual) lineas.push(lineaActual);
      lineaActual = palabras[w];
    }
  }
  if (lineaActual) lineas.push(lineaActual);
  lineas = lineas.slice(0, 3);

  var textoLineas = "";
  var startY = 130 - ((lineas.length - 1) * 14);
  for (var l = 0; l < lineas.length; l++) {
    textoLineas += '<text x="95" y="' + (startY + l * 20) + '" text-anchor="middle" font-family="Georgia" font-size="14" fill="' + colorT + '" font-weight="bold">' + escapeXML(lineas[l]) + "</text>\n";
  }

  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 190 280">' +
    '<rect width="190" height="280" fill="' + color + '"/>' +
    '<rect x="0" y="0" width="10" height="280" fill="rgba(0,0,0,0.3)"/>' +
    '<rect x="10" y="10" width="170" height="260" fill="none" stroke="rgba(255,255,255,0.15)" stroke-width="1"/>' +
    '<rect x="20" y="200" width="150" height="1" fill="rgba(255,255,255,0.3)"/>' +
    textoLineas +
    '<text x="95" y="220" text-anchor="middle" font-family="Arial" font-size="10" fill="rgba(255,255,255,0.75)">' + escapeXML(autor) + "</text>" +
    '<rect x="70" y="240" width="50" height="20" rx="3" fill="rgba(0,0,0,0.25)"/>' +
    '<text x="95" y="255" text-anchor="middle" font-family="Arial" font-size="8" fill="rgba(255,255,255,0.6)">BOOKVERSE</text>' +
    "</svg>"
  );
};

/* Función auxiliar para escapar caracteres XML */
function escapeXML(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/* ============================================================
   SECCIÓN 5 — CLASE LibroOferta (hereda de Libro)
   Demuestra: herencia multinivel, polimorfismo
   ============================================================ */

function LibroOferta(config) {
  /* Herencia de Libro */
  Libro.call(this, config);
  this.descuento = typeof config.descuento === "number" ? config.descuento : 10;
  this.colorPortada = config.colorPortada || "#922b21";
}

LibroOferta.prototype = Object.create(Libro.prototype);
LibroOferta.prototype.constructor = LibroOferta;

/* Polimorfismo: precio con descuento aplicado */
LibroOferta.prototype.calcularPrecioFinal = function () {
  return this.precio * (1 - this.descuento / 100);
};

LibroOferta.prototype.tipo = function () {
  return "LibroOferta";
};

LibroOferta.prototype.etiquetaDescuento = function () {
  return "-" + this.descuento + "% OFF";
};

/* ============================================================
   SECCIÓN 6 — CLASE LibroPremium (hereda de Libro)
   Demuestra: polimorfismo (diferente implementación del mismo método)
   ============================================================ */

function LibroPremium(config) {
  Libro.call(this, config);
  this.extras = config.extras || ["Pasta dura", "Ilustraciones a color"];
  this.colorPortada = config.colorPortada || "#1a3a5c";
}

LibroPremium.prototype = Object.create(Libro.prototype);
LibroPremium.prototype.constructor = LibroPremium;

/* Polimorfismo: precio premium (sin cambio, pero con extras) */
LibroPremium.prototype.calcularPrecioFinal = function () {
  return this.precio; // precio estándar, valor es por los extras
};

LibroPremium.prototype.tipo = function () {
  return "LibroPremium";
};

/* ============================================================
   SECCIÓN 7 — CATÁLOGO DE LIBROS (Array de objetos)
   Demuestra: arrays, objetos literales, operadores
   ============================================================ */

var CATALOGO_RAW = [
  /* 1 */ { id: 1,  titulo: "El Alquimista",                autor: "Paulo Coelho",              genero: "Ficción",         precio: 35.90, stock: 15, rating: 4.8, paginas: 208, anio: 2014, colorPortada: "#8B0000", descripcion: "Una historia sobre seguir los sueños y escuchar al corazón." },
  /* 2 */ { id: 2,  titulo: "Cien Años de Soledad",         autor: "Gabriel García Márquez",    genero: "Ficción",         precio: 42.50, stock: 8,  rating: 4.9, paginas: 471, anio: 1967, colorPortada: "#7B3F00", descripcion: "La saga de la familia Buendía en el mítico Macondo." },
  /* 3 */ { id: 3,  titulo: "1984",                         autor: "George Orwell",             genero: "Ciencia Ficción", precio: 38.00, stock: 12, rating: 4.7, paginas: 328, anio: 1949, colorPortada: "#1a1a1a", descuento: 20, descripcion: "Una distopía sobre el totalitarismo y la vigilancia extrema.", esOferta: true },
  /* 4 */ { id: 4,  titulo: "Harry Potter y la Piedra Filosofal", autor: "J.K. Rowling",       genero: "Fantasía",        precio: 45.00, stock: 20, rating: 4.9, paginas: 309, anio: 1997, colorPortada: "#4B0082", descripcion: "El inicio de la magia en Hogwarts.", esNuevo: true },
  /* 5 */ { id: 5,  titulo: "El Señor de los Anillos",      autor: "J.R.R. Tolkien",           genero: "Fantasía",        precio: 55.00, stock: 10, rating: 4.9, paginas: 1200, anio: 1954, colorPortada: "#2d5a27", extras: ["Mapas ilustrados", "Índice de nombres", "Pasta dura"], esPremium: true, descripcion: "La obra cumbre de la fantasía épica moderna." },
  /* 6 */ { id: 6,  titulo: "Sapiens",                      autor: "Yuval Noah Harari",        genero: "Historia",        precio: 48.00, stock: 14, rating: 4.6, paginas: 443, anio: 2014, colorPortada: "#704214", descripcion: "Una breve historia de la humanidad desde el inicio." },
  /* 7 */ { id: 7,  titulo: "El Nombre del Viento",         autor: "Patrick Rothfuss",         genero: "Fantasía",        precio: 40.00, stock: 7,  rating: 4.8, paginas: 672, anio: 2007, colorPortada: "#3d1f5e", descuento: 15, descripcion: "El día uno de la historia del legendario Kvothe.", esOferta: true },
  /* 8 */ { id: 8,  titulo: "Dune",                         autor: "Frank Herbert",            genero: "Ciencia Ficción", precio: 44.00, stock: 9,  rating: 4.7, paginas: 688, anio: 1965, colorPortada: "#8B6914", descripcion: "La epopeya de política, ecología y religión en Arrakis." },
  /* 9 */ { id: 9,  titulo: "Hábitos Atómicos",             autor: "James Clear",              genero: "Autoayuda",       precio: 36.00, stock: 25, rating: 4.8, paginas: 319, anio: 2018, colorPortada: "#1a6b3c", descripcion: "Cómo construir buenos hábitos y eliminar los malos.", esNuevo: true },
  /* 10 */ { id: 10, titulo: "Código Limpio",               autor: "Robert C. Martin",         genero: "Tecnología",      precio: 65.00, stock: 6,  rating: 4.7, paginas: 431, anio: 2008, colorPortada: "#1a237e", extras: ["Edición especial", "Apéndice de refactoring"], esPremium: true, descripcion: "El arte de escribir código mantenible y elegante." },
  /* 11 */ { id: 11, titulo: "El Código Da Vinci",          autor: "Dan Brown",                genero: "Misterio",        precio: 32.00, stock: 18, rating: 4.4, paginas: 454, anio: 2003, colorPortada: "#2c1810", descuento: 25, descripcion: "Un thriller sobre conspiraciones y arte oculto.", esOferta: true },
  /* 12 */ { id: 12, titulo: "Crimen y Castigo",            autor: "Fiódor Dostoyevski",       genero: "Clásico",         precio: 30.00, stock: 11, rating: 4.6, paginas: 671, anio: 1866, colorPortada: "#4a1942", descripcion: "La psicología del crimen en la Rusia del siglo XIX." },
  /* 13 */ { id: 13, titulo: "El Principito",               autor: "Antoine de Saint-Exupéry", genero: "Ficción",         precio: 25.00, stock: 30, rating: 4.9, paginas: 96,  anio: 1943, colorPortada: "#1565c0", descripcion: "Un cuento filosófico sobre la infancia y la amistad." },
  /* 14 */ { id: 14, titulo: "Orgullo y Prejuicio",         autor: "Jane Austen",              genero: "Romance",         precio: 28.00, stock: 13, rating: 4.7, paginas: 432, anio: 1813, colorPortada: "#880E4F", descripcion: "La ingeniosa historia de amor de Elizabeth Bennet." },
  /* 15 */ { id: 15, titulo: "Pensar Rápido, Pensar Despacio", autor: "Daniel Kahneman",      genero: "Autoayuda",       precio: 52.00, stock: 5,  rating: 4.6, paginas: 499, anio: 2011, colorPortada: "#00695c", extras: ["Notas ampliadas", "Pasta dura"], esPremium: true, descripcion: "Dos sistemas de pensamiento que determinan nuestras decisiones." },
  /* 16 */ { id: 16, titulo: "Los Juegos del Hambre",       autor: "Suzanne Collins",          genero: "Ciencia Ficción", precio: 38.00, stock: 16, rating: 4.5, paginas: 374, anio: 2008, colorPortada: "#b71c1c", descuento: 10, descripcion: "Una distopía de supervivencia y resistencia.", esOferta: true },
  /* 17 */ { id: 17, titulo: "El Problema de los 3 Cuerpos", autor: "Liu Cixin",               genero: "Ciencia Ficción", precio: 46.00, stock: 8,  rating: 4.7, paginas: 400, anio: 2008, colorPortada: "#0d2137", descripcion: "La primera toma de contacto de la humanidad con una civilización alienígena." },
  /* 18 */ { id: 18, titulo: "Matar a un Ruiseñor",         autor: "Harper Lee",               genero: "Ficción",         precio: 33.00, stock: 12, rating: 4.8, paginas: 281, anio: 1960, colorPortada: "#3e2723", descripcion: "Justicia, racismo y la inocencia perdida en el sur de EE.UU." },
  /* 19 */ { id: 19, titulo: "La Sombra del Viento",        autor: "Carlos Ruiz Zafón",        genero: "Misterio",        precio: 37.00, stock: 9,  rating: 4.7, paginas: 576, anio: 2001, colorPortada: "#1b0000", descuento: 12, descripcion: "Un libro misterioso en el Barcelona de posguerra.", esOferta: true },
  /* 20 */ { id: 20, titulo: "Don Quijote de la Mancha",    autor: "Miguel de Cervantes",      genero: "Clásico",         precio: 29.00, stock: 7,  rating: 4.8, paginas: 863, anio: 1605, colorPortada: "#5D4037", descripcion: "La primera novela moderna de la literatura universal." },
  /* 21 */ { id: 21, titulo: "El Hobbit",                   autor: "J.R.R. Tolkien",           genero: "Fantasía",        precio: 39.00, stock: 15, rating: 4.8, paginas: 304, anio: 1937, colorPortada: "#33691e", descripcion: "La aventura de Bilbo Bolsón antes del Anillo." },
  /* 22 */ { id: 22, titulo: "Trabajo Profundo",            autor: "Cal Newport",              genero: "Autoayuda",       precio: 41.00, stock: 11, rating: 4.5, paginas: 296, anio: 2016, colorPortada: "#01579b", descripcion: "Cómo alcanzar el máximo rendimiento en la era de la distracción." }
];

/* ============================================================
   Crear instancias usando las clases correctas según el tipo
   Demuestra: factory pattern, instanceof, operadores
   ============================================================ */
function crearLibro(datos) {
  if (datos.esOferta && datos.descuento) {
    return new LibroOferta(datos);
  } else if (datos.esPremium && datos.extras) {
    return new LibroPremium(datos);
  } else {
    return new Libro(datos);
  }
}

/* Array de instancias — demuestra uso de map (método de array) */
var CATALOGO = CATALOGO_RAW.map(function (d) { return crearLibro(d); });

totalLibros = CATALOGO.length;

/* ============================================================
   SECCIÓN 8 — FUNCIONES UTILITARIAS
   Demuestra: funciones normales, flecha, recursivas, orden superior
   ============================================================ */

/* Función normal */
function formatearPrecio(valor) {
  return "S/ " + parseFloat(valor).toFixed(2);
}

/* Función flecha */
var calcularIGV = function (subtotal) {
  return subtotal * IGV_RATE;
};

/* Función con retorno */
function calcularTotal(subtotal) {
  var igv = calcularIGV(subtotal);
  return subtotal + igv;
}

/* Función recursiva — calcular descuento compuesto */
function calcularDescuentoCompuesto(precio, descuentos) {
  if (!descuentos || descuentos.length === 0) return precio;
  var primero = descuentos[0];
  var resto = descuentos.slice(1);
  return calcularDescuentoCompuesto(precio * (1 - primero / 100), resto);
}

/* Función de orden superior — fábrica de filtros */
var crearFiltroPorCampo = function (campo, valor) {
  return function (libro) {
    return libro[campo] === valor;
  };
};

/* Función de orden superior — composición */
function componer() {
  var fns = Array.prototype.slice.call(arguments);
  return function (x) {
    return fns.reduceRight(function (acc, fn) { return fn(acc); }, x);
  };
}

/* Función de orden superior — debounce para búsqueda */
function debounce(fn, ms) {
  var timer = null;
  return function () {
    var args = arguments;
    var ctx = this;
    clearTimeout(timer);
    timer = setTimeout(function () {
      fn.apply(ctx, args);
    }, ms);
  };
}

/* Función para generar estrellas de calificación */
function generarEstrellas(rating) {
  var llenas = Math.floor(rating);
  var media = rating - llenas >= 0.5 ? 1 : 0;
  var vacias = 5 - llenas - media;
  var estrellas = "";

  /* Uso de while */
  var i = 0;
  while (i < llenas) { estrellas += "★"; i++; }
  i = 0;
  while (i < media) { estrellas += "½"; i++; }
  i = 0;
  while (i < vacias) { estrellas += "☆"; i++; }

  return estrellas;
}

/* Función recursiva — Fibonacci (demostrativo) */
function fibonacci(n) {
  if (n <= 0) return 0;
  if (n === 1) return 1;
  return fibonacci(n - 1) + fibonacci(n - 2);
}

/* ============================================================
   SECCIÓN 9 — CLASE CarritoManager
   Demuestra: Map, encapsulamiento, métodos privados/públicos
   ============================================================ */

var CarritoManager = (function () {
  var STORAGE_KEY = "bookverse_carrito_v1";

  function CarritoManager() {
    /* Uso de Map para almacenar items: id → {libro, cantidad} */
    this._items = new Map();
    this._cargar();
  }

  /* --- Métodos privados (convención con _) --- */

  CarritoManager.prototype._guardar = function () {
    try {
      var data = [];
      this._items.forEach(function (item) {
        data.push({
          id:       item.libro.id,
          nombre:   item.libro.nombre,
          precio:   item.libro.precio,
          descuento: item.libro.descuento || 0,
          genero:   item.libro.genero,
          colorPortada: item.libro.colorPortada,
          autor:    item.libro.autor,
          cantidad: item.cantidad
        });
      });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.warn("No se pudo guardar el carrito:", e.message);
    }
  };

  CarritoManager.prototype._cargar = function () {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      var data = JSON.parse(raw);
      var self = this;

      /* Uso de for...of para iterar array cargado */
      for (var i = 0; i < data.length; i++) {
        var item = data[i];
        /* Buscar el libro en el catálogo usando find (método de array) */
        var libro = CATALOGO.find(function (l) { return l.id === item.id; });
        if (libro) {
          self._items.set(libro.id, { libro: libro, cantidad: item.cantidad });
        }
      }
    } catch (e) {
      console.warn("No se pudo cargar el carrito:", e.message);
    }
  };

  /* --- Métodos públicos --- */

  CarritoManager.prototype.agregar = function (libroId) {
    var libro = CATALOGO.find(function (l) { return l.id === libroId; });
    if (!libro) return false;

    /* Verificar stock */
    if (!libro.estaDisponible()) {
      mostrarToast("Este libro no tiene stock disponible.", "error");
      return false;
    }

    if (this._items.has(libroId)) {
      var item = this._items.get(libroId);
      var nuevaCantidad = item.cantidad + 1;
      /* Verificar que no exceda stock */
      if (nuevaCantidad > libro.stock) {
        mostrarToast("No hay más stock disponible.", "warning");
        return false;
      }
      item.cantidad = nuevaCantidad;
    } else {
      this._items.set(libroId, { libro: libro, cantidad: 1 });
    }

    this._guardar();
    return true;
  };

  CarritoManager.prototype.eliminar = function (libroId) {
    if (this._items.has(libroId)) {
      this._items.delete(libroId);
      this._guardar();
      return true;
    }
    return false;
  };

  CarritoManager.prototype.cambiarCantidad = function (libroId, nuevaCantidad) {
    var libro = CATALOGO.find(function (l) { return l.id === libroId; });
    if (!libro) return;

    var n = parseInt(nuevaCantidad, 10);
    if (n <= 0) {
      this.eliminar(libroId);
      return;
    }

    /* do-while para validar cantidad */
    do {
      if (n > libro.stock) {
        n = libro.stock;
        mostrarToast("Stock máximo: " + libro.stock + " unidades.", "warning");
      }
      break;
    } while (true);

    if (this._items.has(libroId)) {
      this._items.get(libroId).cantidad = n;
      this._guardar();
    }
  };

  CarritoManager.prototype.vaciar = function () {
    this._items.clear();
    this._guardar();
  };

  CarritoManager.prototype.obtenerItems = function () {
    var lista = [];
    this._items.forEach(function (item) {
      lista.push(item);
    });
    return lista;
  };

  CarritoManager.prototype.cantidadTotal = function () {
    var total = 0;
    this._items.forEach(function (item) {
      total += item.cantidad;
    });
    return total;
  };

  /* Subtotal usando reduce (método de array) */
  CarritoManager.prototype.subtotal = function () {
    return this.obtenerItems().reduce(function (acc, item) {
      return acc + (item.libro.calcularPrecioFinal() * item.cantidad);
    }, 0);
  };

  CarritoManager.prototype.igv = function () {
    return calcularIGV(this.subtotal());
  };

  CarritoManager.prototype.total = function () {
    return calcularTotal(this.subtotal());
  };

  CarritoManager.prototype.tieneItems = function () {
    return this._items.size > 0;
  };

  return CarritoManager;
})();

/* ============================================================
   SECCIÓN 10 — CLASE ToastManager
   Gestiona las notificaciones emergentes
   ============================================================ */

var ToastManager = (function () {
  function ToastManager() {
    this._container = null;
    this._queue = [];
  }

  ToastManager.prototype.init = function () {
    this._container = document.getElementById("toastContainer");
  };

  ToastManager.prototype.mostrar = function (mensaje, tipo, duracion) {
    tipo = tipo || "info";
    duracion = duracion || 3000;

    var iconos = { success: "✅", error: "❌", warning: "⚠️", info: "ℹ️" };
    var icono = iconos[tipo] || "ℹ️";

    var toast = document.createElement("div");
    toast.className = "toast " + tipo;
    toast.innerHTML =
      '<span class="toast-icon">' + icono + "</span>" +
      '<span class="toast-msg">' + mensaje + "</span>" +
      '<button class="toast-close" aria-label="Cerrar">✕</button>';

    /* Evento en el botón cerrar — demuestra click */
    var self = this;
    toast.querySelector(".toast-close").addEventListener("click", function () {
      self._cerrar(toast);
    });

    if (this._container) {
      this._container.appendChild(toast);
    }

    /* setTimeout para auto-cerrar */
    var timer = setTimeout(function () {
      self._cerrar(toast);
    }, duracion);

    toast._timer = timer;
  };

  ToastManager.prototype._cerrar = function (toast) {
    clearTimeout(toast._timer);
    toast.classList.add("fade-out");
    /* setTimeout para eliminar del DOM tras animación */
    setTimeout(function () {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    }, 300);
  };

  return ToastManager;
})();

var toastManager = new ToastManager();

/* Función global de toast */
function mostrarToast(mensaje, tipo, duracion) {
  toastManager.mostrar(mensaje, tipo, duracion);
}

/* ============================================================
   SECCIÓN 11 — CLASE UIRenderer
   Renderiza el catálogo y demás componentes en el DOM
   ============================================================ */

var UIRenderer = (function () {
  function UIRenderer(carrito) {
    this.carrito = carrito;
    this._filtrosActivos = {
      busqueda: "",
      genero: "",
      precio: "",
      autor: "",
      orden: "default"
    };
    this._categoriaActiva = "";
  }

  /* Generar portada SVG como data URI */
  UIRenderer.prototype._portadaDataURI = function (libro) {
    var svg = libro.generarPortadaSVG();
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  };

  /* Crear card de libro en el DOM */
  UIRenderer.prototype.crearCardLibro = function (libro) {
    var self = this;
    var card = document.createElement("div");
    card.className = "book-card";
    card.dataset.libroId = libro.id;

    /* Badges */
    var badges = "";
    if (libro instanceof LibroOferta) {
      badges += '<span class="badge badge-oferta">' + libro.etiquetaDescuento() + "</span>";
    }
    if (libro instanceof LibroPremium) {
      badges += '<span class="badge badge-premium">✨ Premium</span>';
    }
    if (libro.esNuevo) {
      badges += '<span class="badge badge-nuevo">Nuevo</span>';
    }
    if (!libro.estaDisponible()) {
      badges += '<span class="badge badge-agotado">Agotado</span>';
    }

    /* Precio */
    var precioFinal = libro.calcularPrecioFinal();
    var bloquePrecios = "";
    if (libro instanceof LibroOferta) {
      bloquePrecios =
        '<span class="book-price-original">' + formatearPrecio(libro.precio) + "</span>" +
        '<span class="book-price">' + formatearPrecio(precioFinal) + "</span>" +
        '<span class="book-price-discount">Ahorras ' + formatearPrecio(libro.precio - precioFinal) + "</span>";
    } else {
      bloquePrecios = '<span class="book-price">' + formatearPrecio(precioFinal) + "</span>";
    }

    var stockInfo = libro.stockStatus();
    var portadaURI = self._portadaDataURI(libro);

    card.innerHTML =
      '<div class="book-badges">' + badges + "</div>" +
      '<div class="book-cover-wrapper">' +
        '<img class="book-cover-img" src="' + portadaURI + '" alt="Portada de ' + escapeXML(libro.nombre) + '" loading="lazy">' +
        '<div class="book-overlay">' +
          '<button class="book-overlay-btn" data-id="' + libro.id + '">Ver detalles</button>' +
        "</div>" +
      "</div>" +
      '<div class="book-info">' +
        '<span class="book-genre">' + escapeXML(libro.genero) + "</span>" +
        '<h3 class="book-title">' + escapeXML(libro.nombre) + "</h3>" +
        '<p class="book-author">' + escapeXML(libro.autor) + "</p>" +
        '<div class="book-rating">' +
          '<span class="stars">' + generarEstrellas(libro.rating) + "</span>" +
          '<span class="rating-count">(' + libro.rating.toFixed(1) + ")</span>" +
        "</div>" +
        '<span class="book-stock ' + stockInfo.clase + '">' + stockInfo.texto + "</span>" +
      "</div>" +
      '<div class="book-footer">' +
        '<div class="book-price-block">' + bloquePrecios + "</div>" +
        '<button class="add-to-cart-btn" data-id="' + libro.id + '" aria-label="Agregar al carrito" ' + (!libro.estaDisponible() ? "disabled" : "") + ">+</button>" +
      "</div>";

    /* Event: botón agregar al carrito — propagación bubbling */
    var btnAgregar = card.querySelector(".add-to-cart-btn");
    btnAgregar.addEventListener("click", function (e) {
      e.stopPropagation(); /* stopPropagation — evita que el click llegue al card */
      var id = parseInt(this.dataset.id, 10);
      if (self.carrito.agregar(id)) {
        mostrarToast("¡" + libro.nombre + " añadido al carrito!", "success");
        self.actualizarBadgeCarrito();
        self._animarBadge();
      }
    });

    /* Event: botón "Ver detalles" */
    var btnDetalle = card.querySelector(".book-overlay-btn");
    if (btnDetalle) {
      btnDetalle.addEventListener("click", function (e) {
        e.stopPropagation();
        mostrarToast("Título: " + libro.nombre + " | " + libro.paginas + " págs. | " + libro.anio, "info", 4000);
      });
    }

    return card;
  };

  /* Renderizar catálogo filtrado/ordenado */
  UIRenderer.prototype.renderizarCatalogo = function (contenedorId, libros) {
    var contenedor = document.getElementById(contenedorId);
    var emptyState = document.getElementById("emptyState");
    var resultsCount = document.getElementById("resultsCount");
    if (!contenedor) return;

    contenedor.innerHTML = "";

    if (libros.length === 0) {
      if (emptyState) emptyState.style.display = "block";
      if (resultsCount) resultsCount.textContent = "Sin resultados";
      return;
    }

    if (emptyState) emptyState.style.display = "none";
    if (resultsCount) resultsCount.textContent = libros.length + " libro" + (libros.length !== 1 ? "s" : "") + " encontrado" + (libros.length !== 1 ? "s" : "");

    var self = this;
    /* Uso de forEach para renderizar cards */
    libros.forEach(function (libro, indice) {
      var card = self.crearCardLibro(libro);
      /* Animación escalonada con setTimeout */
      setTimeout(function () {
        contenedor.appendChild(card);
      }, indice * 30);
    });
  };

  /* Aplicar filtros y orden al catálogo */
  UIRenderer.prototype.obtenerLibrosFiltrados = function (catalogo) {
    var f = this._filtrosActivos;
    var resultado = catalogo;

    /* filter (método de array) — búsqueda */
    if (f.busqueda) {
      var termino = f.busqueda.toLowerCase();
      resultado = resultado.filter(function (l) {
        return l.nombre.toLowerCase().indexOf(termino) !== -1 ||
               l.autor.toLowerCase().indexOf(termino) !== -1;
      });
    }

    /* filter — categoría activa */
    if (this._categoriaActiva) {
      var catActiva = this._categoriaActiva;
      resultado = resultado.filter(crearFiltroPorCampo("genero", catActiva));
    }

    /* filter — filtro de género del select */
    if (f.genero) {
      var gen = f.genero;
      resultado = resultado.filter(crearFiltroPorCampo("genero", gen));
    }

    /* filter — filtro de precio */
    if (f.precio) {
      var partes = f.precio.split("-");
      var min = parseFloat(partes[0]);
      var max = parseFloat(partes[1]);
      resultado = resultado.filter(function (l) {
        var p = l.calcularPrecioFinal();
        return p >= min && p <= max;
      });
    }

    /* filter — filtro de autor */
    if (f.autor) {
      var autorFiltro = f.autor;
      resultado = resultado.filter(function (l) { return l.autor === autorFiltro; });
    }

    /* sort (método de array) — ordenamiento */
    resultado = resultado.slice(); /* clonar para no mutar original */
    switch (f.orden) {
      case "price-asc":
        resultado.sort(function (a, b) { return a.calcularPrecioFinal() - b.calcularPrecioFinal(); });
        break;
      case "price-desc":
        resultado.sort(function (a, b) { return b.calcularPrecioFinal() - a.calcularPrecioFinal(); });
        break;
      case "name-asc":
        resultado.sort(function (a, b) { return a.nombre.localeCompare(b.nombre); });
        break;
      case "name-desc":
        resultado.sort(function (a, b) { return b.nombre.localeCompare(a.nombre); });
        break;
      case "rating-desc":
        resultado.sort(function (a, b) { return b.rating - a.rating; });
        break;
      default:
        /* Mantener orden original */
        break;
    }

    return resultado;
  };

  /* Renderizar categorías */
  UIRenderer.prototype.renderizarCategorias = function () {
    var contenedor = document.getElementById("categoryGrid");
    if (!contenedor) return;

    var self = this;

    /* map + reduce para contar por género */
    var conteoGeneros = CATALOGO.reduce(function (acc, libro) {
      acc[libro.genero] = (acc[libro.genero] || 0) + 1;
      return acc;
    }, {});

    var configGeneros = {
      "Ficción":          { icono: "📖", color: "#8B0000" },
      "Ciencia Ficción":  { icono: "🚀", color: "#003366" },
      "Fantasía":         { icono: "🧙", color: "#4B0082" },
      "Misterio":         { icono: "🔍", color: "#1a1a1a" },
      "Historia":         { icono: "🏛️", color: "#704214" },
      "Autoayuda":        { icono: "💪", color: "#2E8B57" },
      "Tecnología":       { icono: "💻", color: "#1a237e" },
      "Clásico":          { icono: "📜", color: "#5D4037" },
      "Romance":          { icono: "💝", color: "#880E4F" }
    };

    contenedor.innerHTML = "";

    Object.keys(conteoGeneros).forEach(function (genero) {
      var cfg = configGeneros[genero] || { icono: "📚", color: "#555" };
      var count = conteoGeneros[genero];

      var card = document.createElement("div");
      card.className = "category-card";
      card.style.borderColor = "transparent";
      card.innerHTML =
        '<span class="category-icon">' + cfg.icono + "</span>" +
        '<span class="category-name">' + genero + "</span>" +
        '<span class="category-count">' + count + " título" + (count > 1 ? "s" : "") + "</span>";

      /* Evento click — captura con bubble por defecto */
      card.addEventListener("click", function () {
        /* Si ya está activa, desactivar */
        if (self._categoriaActiva === genero) {
          self._categoriaActiva = "";
          card.classList.remove("active");
        } else {
          /* Desactivar todas las cards */
          document.querySelectorAll(".category-card").forEach(function (c) {
            c.classList.remove("active");
          });
          self._categoriaActiva = genero;
          card.classList.add("active");
          /* Limpiar el select de género también */
          var selectGenero = document.getElementById("filterCategory");
          if (selectGenero) selectGenero.value = "";
          self._filtrosActivos.genero = "";
        }

        /* Scrollear al catálogo */
        document.getElementById("catalogo").scrollIntoView({ behavior: "smooth" });
        self.refrescarCatalogo();
        self.actualizarInfoFiltros();
      });

      contenedor.appendChild(card);
    });

    /* Footer de géneros */
    var footerGenres = document.getElementById("footerGenres");
    if (footerGenres) {
      footerGenres.innerHTML = "";
      Object.keys(configGeneros).forEach(function (g) {
        if (conteoGeneros[g]) {
          var li = document.createElement("li");
          li.innerHTML = '<a href="#catalogo">' + g + "</a>";
          li.querySelector("a").addEventListener("click", function (e) {
            e.preventDefault();
            self._categoriaActiva = g;
            self.refrescarCatalogo();
            document.getElementById("catalogo").scrollIntoView({ behavior: "smooth" });
          });
          footerGenres.appendChild(li);
        }
      });
    }
  };

  /* Poblar selects de filtros */
  UIRenderer.prototype.poblarFiltros = function () {
    /* Géneros únicos — uso de some para verificar existencia */
    var generosUnicos = [];
    CATALOGO.forEach(function (l) {
      var yaExiste = generosUnicos.some(function (g) { return g === l.genero; });
      if (!yaExiste) generosUnicos.push(l.genero);
    });
    generosUnicos.sort();

    var selectGenero = document.getElementById("filterCategory");
    if (selectGenero) {
      generosUnicos.forEach(function (g) {
        var op = document.createElement("option");
        op.value = g;
        op.textContent = g;
        selectGenero.appendChild(op);
      });
    }

    /* Autores únicos — uso de every para validar */
    var autoresUnicos = [];
    CATALOGO.forEach(function (l) {
      var yaExiste = autoresUnicos.some(function (a) { return a === l.autor; });
      if (!yaExiste) autoresUnicos.push(l.autor);
    });
    autoresUnicos.sort();

    var selectAutor = document.getElementById("filterAuthor");
    if (selectAutor) {
      autoresUnicos.forEach(function (a) {
        var op = document.createElement("option");
        op.value = a;
        op.textContent = a;
        selectAutor.appendChild(op);
      });
    }
  };

  /* Refrescar catálogo con filtros actuales */
  UIRenderer.prototype.refrescarCatalogo = function () {
    var filtrados = this.obtenerLibrosFiltrados(CATALOGO);
    this.renderizarCatalogo("bookGrid", filtrados);
  };

  /* Actualizar badge del carrito */
  UIRenderer.prototype.actualizarBadgeCarrito = function () {
    var badge = document.getElementById("cartCount");
    if (badge) {
      badge.textContent = this.carrito.cantidadTotal();
    }
  };

  UIRenderer.prototype._animarBadge = function () {
    var badge = document.getElementById("cartCount");
    if (!badge) return;
    badge.classList.add("bump");
    setTimeout(function () { badge.classList.remove("bump"); }, 200);
  };

  /* Renderizar contenido del carrito */
  UIRenderer.prototype.renderizarCarrito = function () {
    var body = document.getElementById("cartBody");
    var footer = document.getElementById("cartFooter");
    if (!body) return;

    var self = this;
    var items = this.carrito.obtenerItems();

    if (items.length === 0) {
      body.innerHTML =
        '<div class="cart-empty">' +
          '<div class="cart-empty-icon">🛒</div>' +
          '<h3>Tu carrito está vacío</h3>' +
          '<p>Agrega libros para comenzar a comprar</p>' +
        "</div>";
      if (footer) footer.style.display = "none";
      return;
    }

    if (footer) footer.style.display = "block";

    body.innerHTML = "";

    /* Uso de for...i para crear items del carrito */
    for (var i = 0; i < items.length; i++) {
      (function (item) {
        var portadaURI = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(item.libro.generarPortadaSVG());
        var precioFinal = item.libro.calcularPrecioFinal();

        var div = document.createElement("div");
        div.className = "cart-item";
        div.dataset.libroId = item.libro.id;
        div.innerHTML =
          '<div class="cart-item-cover">' +
            '<img src="' + portadaURI + '" alt="' + escapeXML(item.libro.nombre) + '" style="width:100%;height:100%;object-fit:cover;">' +
          "</div>" +
          '<div class="cart-item-body">' +
            '<div class="cart-item-title">' + escapeXML(item.libro.nombre) + "</div>" +
            '<div class="cart-item-author">' + escapeXML(item.libro.autor) + "</div>" +
            '<div class="cart-item-price">' + formatearPrecio(precioFinal * item.cantidad) + "</div>" +
            '<div class="cart-item-controls">' +
              '<button class="qty-btn btn-dec" data-id="' + item.libro.id + '">−</button>' +
              '<span class="qty-number">' + item.cantidad + "</span>" +
              '<button class="qty-btn btn-inc" data-id="' + item.libro.id + '">+</button>' +
              '<button class="cart-item-remove" data-id="' + item.libro.id + '" title="Eliminar">🗑️</button>' +
            "</div>" +
          "</div>";

        /* Eventos de cantidad */
        div.querySelector(".btn-dec").addEventListener("click", function () {
          var id = parseInt(this.dataset.id, 10);
          var itemActual = self.carrito._items.get(id);
          if (itemActual) {
            self.carrito.cambiarCantidad(id, itemActual.cantidad - 1);
            self.renderizarCarrito();
            self.actualizarBadgeCarrito();
          }
        });

        div.querySelector(".btn-inc").addEventListener("click", function () {
          var id = parseInt(this.dataset.id, 10);
          var itemActual = self.carrito._items.get(id);
          if (itemActual) {
            self.carrito.cambiarCantidad(id, itemActual.cantidad + 1);
            self.renderizarCarrito();
            self.actualizarBadgeCarrito();
          }
        });

        div.querySelector(".cart-item-remove").addEventListener("click", function () {
          var id = parseInt(this.dataset.id, 10);
          var nombreLibro = self.carrito._items.get(id).libro.nombre;
          self.carrito.eliminar(id);
          self.renderizarCarrito();
          self.actualizarBadgeCarrito();
          mostrarToast(nombreLibro + " eliminado del carrito.", "info");
        });

        body.appendChild(div);
      })(items[i]);
    }

    /* Actualizar totales */
    var subtotal = this.carrito.subtotal();
    var igv = this.carrito.igv();
    var total = this.carrito.total();

    var elSub = document.getElementById("cartSubtotal");
    var elIgv = document.getElementById("cartIgv");
    var elTot = document.getElementById("cartTotal");
    if (elSub) elSub.textContent = formatearPrecio(subtotal);
    if (elIgv) elIgv.textContent = formatearPrecio(igv);
    if (elTot) elTot.textContent = formatearPrecio(total);
  };

  /* Renderizar sección de ofertas */
  UIRenderer.prototype.renderizarOfertas = function () {
    var self = this;
    /* filter — solo libros con descuento */
    var librosOferta = CATALOGO.filter(function (l) {
      return l instanceof LibroOferta;
    });

    this.renderizarCatalogo("offersGrid", librosOferta);
  };

  /* Mostrar info de filtros activos */
  UIRenderer.prototype.actualizarInfoFiltros = function () {
    var el = document.getElementById("activeFilters");
    if (!el) return;

    var filtrosTexto = [];
    if (this._filtrosActivos.busqueda) filtrosTexto.push('Búsqueda: "' + this._filtrosActivos.busqueda + '"');
    if (this._categoriaActiva) filtrosTexto.push("Género: " + this._categoriaActiva);
    else if (this._filtrosActivos.genero) filtrosTexto.push("Género: " + this._filtrosActivos.genero);
    if (this._filtrosActivos.precio) filtrosTexto.push("Precio: S/ " + this._filtrosActivos.precio.replace("-", " – S/ "));
    if (this._filtrosActivos.autor) filtrosTexto.push("Autor: " + this._filtrosActivos.autor);

    el.textContent = filtrosTexto.length > 0 ? "Filtros: " + filtrosTexto.join(" | ") : "";
  };

  /* Renderizar hero con portadas */
  UIRenderer.prototype.renderizarHero = function () {
    var stack = document.getElementById("heroBookStack");
    if (!stack) return;

    /* Tomar los 5 primeros libros con every para verificar */
    var todosConPortada = CATALOGO.every(function (l) { return typeof l.generarPortadaSVG === "function"; });
    var librosHero = CATALOGO.slice(0, 5);

    var alturas = [180, 220, 250, 210, 175];
    stack.innerHTML = "";

    librosHero.forEach(function (libro, idx) {
      var uri = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(libro.generarPortadaSVG());
      var img = document.createElement("img");
      img.src = uri;
      img.alt = libro.nombre;
      img.className = "book-cover-preview";
      img.style.height = alturas[idx] + "px";
      img.style.width = "auto";
      img.style.borderRadius = "4px 12px 12px 4px";
      stack.appendChild(img);
    });
  };

  return UIRenderer;
})();

/* ============================================================
   SECCIÓN 12 — CLASE FormularioContacto
   Demuestra: validaciones, eventos, DOM
   ============================================================ */

var FormularioContacto = (function () {
  function FormularioContacto() {
    this._form = null;
    this._enviando = false;
  }

  FormularioContacto.prototype.init = function () {
    var self = this;
    this._form = document.getElementById("contactForm");
    if (!this._form) return;

    var textarea = document.getElementById("contactMensaje");
    var charCount = document.getElementById("charCount");

    /* Evento: input en textarea — demuestra input event */
    if (textarea && charCount) {
      textarea.addEventListener("input", function () {
        var len = this.value.length;
        charCount.textContent = len + " / 500";
        if (len > 500) {
          this.value = this.value.substring(0, 500);
          charCount.textContent = "500 / 500";
        }
        /* Validar en tiempo real */
        self._validarCampo(this, len >= 20, "El mensaje debe tener al menos 20 caracteres.", "errMensaje");
      });
    }

    /* Evento: focus y blur — demuestra ambos */
    var inputs = this._form.querySelectorAll("input, select, textarea");
    for (var i = 0; i < inputs.length; i++) {
      (function (campo) {
        campo.addEventListener("focus", function () {
          this.parentNode.style.transition = "transform 0.2s";
        });
        campo.addEventListener("blur", function () {
          self._validarCampoBlur(this);
        });
        /* keyup — limpiar error al escribir */
        campo.addEventListener("keyup", function () {
          if (this.classList.contains("error") && this.value.trim()) {
            this.classList.remove("error");
          }
        });
        /* keydown — detectar Enter */
        campo.addEventListener("keydown", function (e) {
          if (e.key === "Enter" && campo.tagName !== "TEXTAREA") {
            e.preventDefault();
          }
        });
        /* change — select */
        if (campo.tagName === "SELECT") {
          campo.addEventListener("change", function () {
            self._validarCampoBlur(this);
          });
        }
      })(inputs[i]);
    }

    /* Evento: submit */
    this._form.addEventListener("submit", function (e) {
      e.preventDefault();
      self._manejarEnvio();
    });
  };

  FormularioContacto.prototype._validarCampo = function (campo, condicion, mensajeErr, idError) {
    var errEl = document.getElementById(idError);
    if (condicion) {
      campo.classList.remove("error");
      campo.classList.add("success");
      if (errEl) { errEl.textContent = ""; errEl.classList.remove("visible"); }
      return true;
    } else {
      campo.classList.remove("success");
      campo.classList.add("error");
      if (errEl) { errEl.textContent = mensajeErr; errEl.classList.add("visible"); }
      return false;
    }
  };

  FormularioContacto.prototype._validarCampoBlur = function (campo) {
    var nombre = campo.name || campo.id;
    var val = campo.value.trim();
    switch (nombre) {
      case "nombre":
        this._validarCampo(campo, val.length >= 3, "El nombre debe tener al menos 3 caracteres.", "errNombre");
        break;
      case "email":
        var re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        this._validarCampo(campo, re.test(val), "Ingresa un email válido.", "errEmail");
        break;
      case "telefono":
        if (val) {
          this._validarCampo(campo, /^[+]?[\d\s\-()]{7,15}$/.test(val), "Teléfono inválido.", "errTelefono");
        }
        break;
      case "asunto":
        this._validarCampo(campo, val !== "", "Selecciona un asunto.", "errAsunto");
        break;
      case "mensaje":
        this._validarCampo(campo, val.length >= 20, "El mensaje debe tener al menos 20 caracteres.", "errMensaje");
        break;
    }
  };

  FormularioContacto.prototype._validarTodo = function () {
    var ok = true;
    var nombre = document.getElementById("contactNombre");
    var email = document.getElementById("contactEmail");
    var telefono = document.getElementById("contactTelefono");
    var asunto = document.getElementById("contactAsunto");
    var mensaje = document.getElementById("contactMensaje");
    var terminos = document.getElementById("contactTerminos");

    if (!this._validarCampo(nombre, nombre.value.trim().length >= 3, "El nombre debe tener al menos 3 caracteres.", "errNombre")) ok = false;

    var re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!this._validarCampo(email, re.test(email.value.trim()), "Ingresa un email válido.", "errEmail")) ok = false;

    if (telefono.value.trim()) {
      if (!this._validarCampo(telefono, /^[+]?[\d\s\-()]{7,15}$/.test(telefono.value.trim()), "Teléfono inválido.", "errTelefono")) ok = false;
    }

    if (!this._validarCampo(asunto, asunto.value !== "", "Selecciona un asunto.", "errAsunto")) ok = false;
    if (!this._validarCampo(mensaje, mensaje.value.trim().length >= 20, "El mensaje debe tener al menos 20 caracteres.", "errMensaje")) ok = false;

    var errTerminos = document.getElementById("errTerminos");
    if (!terminos.checked) {
      if (errTerminos) { errTerminos.textContent = "Debes aceptar los términos."; errTerminos.classList.add("visible"); }
      ok = false;
    } else {
      if (errTerminos) { errTerminos.textContent = ""; errTerminos.classList.remove("visible"); }
    }

    return ok;
  };

  FormularioContacto.prototype._manejarEnvio = function () {
    if (this._enviando) return;

    if (!this._validarTodo()) {
      mostrarToast("Por favor corrige los errores antes de enviar.", "error");
      return;
    }

    this._enviando = true;
    var btn = document.getElementById("submitBtn");
    if (btn) btn.textContent = "Enviando...";

    var self = this;

    /* setTimeout simula el envío asíncrono */
    setTimeout(function () {
      mostrarToast("¡Mensaje enviado con éxito! Te responderemos pronto.", "success", 5000);
      self._form.reset();
      /* Limpiar clases de validación */
      var campos = self._form.querySelectorAll("input, select, textarea");
      for (var i = 0; i < campos.length; i++) {
        campos[i].classList.remove("error", "success");
      }
      var errores = self._form.querySelectorAll(".field-error");
      for (var j = 0; j < errores.length; j++) {
        errores[j].textContent = "";
        errores[j].classList.remove("visible");
      }
      var charCount = document.getElementById("charCount");
      if (charCount) charCount.textContent = "0 / 500";

      self._enviando = false;
      if (btn) btn.textContent = "Enviar Mensaje";
    }, 1500);
  };

  return FormularioContacto;
})();

/* ============================================================
   SECCIÓN 13 — CONTADOR REGRESIVO (Temporizadores)
   Demuestra: setInterval, operadores aritméticos
   ============================================================ */

function iniciarContador() {
  var FIN_OFERTA = new Date();
  FIN_OFERTA.setHours(FIN_OFERTA.getHours() + 23);
  FIN_OFERTA.setMinutes(FIN_OFERTA.getMinutes() + 59);
  FIN_OFERTA.setSeconds(FIN_OFERTA.getSeconds() + 59);

  function pad(n) { return n < 10 ? "0" + n : String(n); }

  var interval = setInterval(function () {
    var ahora = new Date();
    var diff = FIN_OFERTA - ahora;

    if (diff <= 0) {
      clearInterval(interval);
      return;
    }

    /* Operadores aritméticos para calcular tiempo */
    var horas   = Math.floor(diff / (1000 * 60 * 60));
    var minutos = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    var segundos = Math.floor((diff % (1000 * 60)) / 1000);

    var elH = document.getElementById("cdHoras");
    var elM = document.getElementById("cdMinutos");
    var elS = document.getElementById("cdSegundos");

    if (elH) elH.textContent = pad(horas);
    if (elM) elM.textContent = pad(minutos);
    if (elS) elS.textContent = pad(segundos);
  }, 1000);
}

/* ============================================================
   SECCIÓN 14 — APLICACIÓN PRINCIPAL
   Demuestra: eventos load, scroll, click, propagación
   ============================================================ */

var App = (function () {
  function App() {
    this.carrito = new CarritoManager();
    this.ui = new UIRenderer(this.carrito);
    this.formulario = new FormularioContacto();
    this._busquedaDebounced = null;
  }

  App.prototype.init = function () {
    var self = this;

    /* Inicializar componentes */
    toastManager.init();
    this.ui.renderizarCategorias();
    this.ui.poblarFiltros();
    this.ui.refrescarCatalogo();
    this.ui.renderizarOfertas();
    this.ui.renderizarHero();
    this.ui.actualizarBadgeCarrito();
    this.formulario.init();
    iniciarContador();
    this._configurarNavbar();
    this._configurarCarrito();
    this._configurarFiltros();
    this._configurarBusqueda();
    this._configurarScrollTop();
    this._configurarPropagacion();
    this._actualizarAno();

    /* Mensaje de bienvenida con setTimeout */
    setTimeout(function () {
      mostrarToast("¡Bienvenido a " + APP_NAME + "! Descubre nuestra colección.", "info", 4000);
    }, 800);

    /* setInterval para animar estadística de clientes */
    var contador = 1200;
    var animInterval = setInterval(function () {
      contador += Math.floor(Math.random() * 3);
      var el = document.getElementById("statClientes");
      if (el) el.textContent = contador.toLocaleString("es-PE") + "+";
    }, 5000);
  };

  /* Configurar navbar — scroll event */
  App.prototype._configurarNavbar = function () {
    var navbar = document.getElementById("navbar");
    var navLinks = document.querySelectorAll(".nav-link");
    var secciones = ["inicio", "catalogo", "ofertas", "nosotros", "contacto"];

    /* Evento scroll en el documento */
    document.addEventListener("scroll", function () {
      /* Navbar scroll */
      if (window.scrollY > 50) {
        navbar.classList.add("scrolled");
      } else {
        navbar.classList.remove("scrolled");
      }

      /* Activar link de navegación según sección visible */
      var actual = "";
      for (var i = 0; i < secciones.length; i++) {
        var sec = document.getElementById(secciones[i]);
        if (sec) {
          var rect = sec.getBoundingClientRect();
          if (rect.top <= 100) {
            actual = secciones[i];
          }
        }
      }

      navLinks.forEach(function (link) {
        link.classList.remove("active");
        if (link.getAttribute("href") === "#" + actual) {
          link.classList.add("active");
        }
      });
    });

    /* Menú hamburguesa — click event */
    var toggle = document.getElementById("menuToggle");
    var navLinksList = document.getElementById("navLinks");
    if (toggle && navLinksList) {
      toggle.addEventListener("click", function (e) {
        e.stopPropagation(); /* Evitar propagación al document */
        toggle.classList.toggle("open");
        navLinksList.classList.toggle("open");
        toggle.setAttribute("aria-expanded", navLinksList.classList.contains("open"));
      });

      /* Cerrar menú al hacer click en un link */
      navLinksList.querySelectorAll(".nav-link").forEach(function (link) {
        link.addEventListener("click", function () {
          toggle.classList.remove("open");
          navLinksList.classList.remove("open");
        });
      });
    }

    /* Botones hero */
    var heroComprar = document.getElementById("heroComprarBtn");
    var heroVer = document.getElementById("heroVerBtn");
    if (heroComprar) {
      heroComprar.addEventListener("click", function () {
        document.getElementById("catalogo").scrollIntoView({ behavior: "smooth" });
      });
    }
    if (heroVer) {
      heroVer.addEventListener("click", function () {
        document.getElementById("catalogo").scrollIntoView({ behavior: "smooth" });
      });
    }

    /* Reset de catálogo desde botón vacío */
    var emptyReset = document.getElementById("emptyResetBtn");
    if (emptyReset) {
      emptyReset.addEventListener("click", function () {
        app._resetFiltros();
      });
    }
  };

  /* Configurar carrito */
  App.prototype._configurarCarrito = function () {
    var self = this;
    var overlay = document.getElementById("cartOverlay");
    var cartBtn = document.getElementById("cartBtn");
    var cartClose = document.getElementById("cartClose");
    var clearBtn = document.getElementById("clearCartBtn");
    var checkoutBtn = document.getElementById("checkoutBtn");

    /* Abrir carrito */
    cartBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      self._abrirCarrito();
    });

    /* Cerrar con botón */
    cartClose.addEventListener("click", function () {
      self._cerrarCarrito();
    });

    /* Cerrar al hacer click fuera del modal
       Demuestra: propagación bubbling — el click llega al overlay */
    overlay.addEventListener("click", function (e) {
      /* El modal stopPropagation — el click fuera llega aquí */
      self._cerrarCarrito();
    });

    /* Modal intercepta click para no cerrar — stopPropagation */
    var modal = document.getElementById("cartModal");
    modal.addEventListener("click", function (e) {
      e.stopPropagation();
    });

    /* Vaciar carrito */
    clearBtn.addEventListener("click", function () {
      self.carrito.vaciar();
      self.ui.renderizarCarrito();
      self.ui.actualizarBadgeCarrito();
      mostrarToast("Carrito vaciado.", "info");
    });

    /* Checkout */
    checkoutBtn.addEventListener("click", function () {
      var total = self.carrito.total();
      mostrarToast("Total a pagar: " + formatearPrecio(total) + " (incluye IGV). Función en desarrollo.", "info", 5000);
    });

    /* Tecla Escape cierra el carrito — keydown event */
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && overlay.classList.contains("open")) {
        self._cerrarCarrito();
      }
    });
  };

  App.prototype._abrirCarrito = function () {
    var overlay = document.getElementById("cartOverlay");
    this.ui.renderizarCarrito();
    overlay.classList.add("open");
    document.body.style.overflow = "hidden";
  };

  App.prototype._cerrarCarrito = function () {
    var overlay = document.getElementById("cartOverlay");
    overlay.classList.remove("open");
    document.body.style.overflow = "";
  };

  /* Configurar filtros */
  App.prototype._configurarFiltros = function () {
    var self = this;

    var selectGenero = document.getElementById("filterCategory");
    var selectPrecio = document.getElementById("filterPrice");
    var selectAutor = document.getElementById("filterAuthor");
    var selectOrden = document.getElementById("sortOrder");
    var clearBtn = document.getElementById("clearFiltersBtn");

    /* Evento change en selects */
    if (selectGenero) {
      selectGenero.addEventListener("change", function () {
        self.ui._filtrosActivos.genero = this.value;
        self.ui._categoriaActiva = ""; /* Desactivar categoría visual */
        document.querySelectorAll(".category-card").forEach(function (c) {
          c.classList.remove("active");
        });
        self.ui.refrescarCatalogo();
        self.ui.actualizarInfoFiltros();
      });
    }

    if (selectPrecio) {
      selectPrecio.addEventListener("change", function () {
        self.ui._filtrosActivos.precio = this.value;
        self.ui.refrescarCatalogo();
        self.ui.actualizarInfoFiltros();
      });
    }

    if (selectAutor) {
      selectAutor.addEventListener("change", function () {
        self.ui._filtrosActivos.autor = this.value;
        self.ui.refrescarCatalogo();
        self.ui.actualizarInfoFiltros();
      });
    }

    if (selectOrden) {
      selectOrden.addEventListener("change", function () {
        self.ui._filtrosActivos.orden = this.value;
        self.ui.refrescarCatalogo();
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        self._resetFiltros();
      });
    }
  };

  App.prototype._resetFiltros = function () {
    this.ui._filtrosActivos = { busqueda: "", genero: "", precio: "", autor: "", orden: "default" };
    this.ui._categoriaActiva = "";

    var searchInput = document.getElementById("searchInput");
    if (searchInput) searchInput.value = "";

    var searchClear = document.getElementById("searchClear");
    if (searchClear) searchClear.classList.remove("visible");

    ["filterCategory", "filterPrice", "filterAuthor", "sortOrder"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.value = (id === "sortOrder") ? "default" : "";
    });

    document.querySelectorAll(".category-card").forEach(function (c) {
      c.classList.remove("active");
    });

    this.ui.refrescarCatalogo();
    this.ui.actualizarInfoFiltros();
  };

  /* Configurar búsqueda */
  App.prototype._configurarBusqueda = function () {
    var self = this;
    var input = document.getElementById("searchInput");
    var clearBtn = document.getElementById("searchClear");

    /* Debounce para búsqueda — demuestra función de orden superior */
    this._busquedaDebounced = debounce(function (termino) {
      self.ui._filtrosActivos.busqueda = termino;
      self.ui.refrescarCatalogo();
      self.ui.actualizarInfoFiltros();
    }, 300);

    if (input) {
      /* Evento input — búsqueda en tiempo real */
      input.addEventListener("input", function () {
        var val = this.value.trim();
        if (clearBtn) {
          if (val) clearBtn.classList.add("visible");
          else clearBtn.classList.remove("visible");
        }
        self._busquedaDebounced(val);
      });

      /* keyup — alternativamente responde a teclas */
      input.addEventListener("keyup", function (e) {
        if (e.key === "Enter") {
          var val = this.value.trim();
          self.ui._filtrosActivos.busqueda = val;
          self.ui.refrescarCatalogo();
          self.ui.actualizarInfoFiltros();
        }
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        if (input) input.value = "";
        clearBtn.classList.remove("visible");
        self.ui._filtrosActivos.busqueda = "";
        self.ui.refrescarCatalogo();
        self.ui.actualizarInfoFiltros();
      });
    }
  };

  /* Configurar botón scroll top */
  App.prototype._configurarScrollTop = function () {
    var btn = document.getElementById("scrollTopBtn");
    if (!btn) return;

    window.addEventListener("scroll", function () {
      if (window.scrollY > 400) {
        btn.classList.add("visible");
      } else {
        btn.classList.remove("visible");
      }
    });

    btn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  };

  /* Configurar propagación de eventos (capturing y bubbling) */
  App.prototype._configurarPropagacion = function () {
    /* CAPTURING PHASE — detecta clicks en fase de captura (de exterior hacia interior) */
    document.addEventListener("click", function (e) {
      /* Registrar en modo capturing (fase de captura, antes de llegar al target) */
      if (DEBUG) {
        console.log("[Capturing] click en:", e.target.tagName, e.eventPhase);
      }
    }, true); /* true = fase de captura */

    /* BUBBLING PHASE — detecta clicks que suben del target hacia document */
    document.addEventListener("click", function (e) {
      if (DEBUG) {
        console.log("[Bubbling] click en:", e.target.tagName, e.eventPhase);
      }
    }, false); /* false/default = fase de burbujeo */
  };

  App.prototype._actualizarAno = function () {
    var el = document.getElementById("currentYear");
    if (el) el.textContent = new Date().getFullYear();
  };

  return App;
})();

/* ============================================================
   SECCIÓN 15 — VERIFICACIONES ADICIONALES DE CONCEPTOS
   Uso de métodos de array: map, filter, reduce, find, some, every, sort
   ============================================================ */

/* Estadísticas del catálogo usando métodos de array */
function calcularEstadisticasCatalogo() {
  /* map — extraer precios */
  var precios = CATALOGO.map(function (l) { return l.calcularPrecioFinal(); });

  /* reduce — precio promedio */
  var precioPromedio = precios.reduce(function (acc, p) { return acc + p; }, 0) / precios.length;

  /* find — libro más caro */
  var maxPrecio = Math.max.apply(null, precios);
  var libroMasCaro = CATALOGO.find(function (l) { return l.calcularPrecioFinal() === maxPrecio; });

  /* some — ¿hay algún libro agotado? */
  var hayAgotados = CATALOGO.some(function (l) { return l.stock === 0; });

  /* every — ¿todos tienen calificación mayor a 4? */
  var todosCalificados = CATALOGO.every(function (l) { return l.rating >= 4.0; });

  /* sort — ordenar por rating */
  var mejoresLibros = CATALOGO.slice().sort(function (a, b) { return b.rating - a.rating; }).slice(0, 3);

  return {
    total: CATALOGO.length,
    precioPromedio: precioPromedio,
    libroMasCaro: libroMasCaro ? libroMasCaro.nombre : "N/A",
    hayAgotados: hayAgotados,
    todosCalificados: todosCalificados,
    mejoresLibros: mejoresLibros.map(function (l) { return l.nombre; })
  };
}

/* ============================================================
   SECCIÓN 16 — INICIALIZACIÓN
   Evento: load — se dispara cuando el DOM está listo
   ============================================================ */

var app = null;

/* Evento load — inicializar la aplicación cuando el DOM cargue */
window.addEventListener("load", function () {
  app = new App();
  app.init();

  /* Verificación de tipos (demuestra valores y tipos de datos) */
  var stats = calcularEstadisticasCatalogo();
  if (DEBUG) {
    console.log("=== BookVerse " + VERSION + " ===");
    console.log("Tipo de CATALOGO:", typeof CATALOGO, Array.isArray(CATALOGO));
    console.log("Tipo de IGV:", typeof IGV_RATE);
    console.log("Tipo de APP_NAME:", typeof APP_NAME);
    console.log("Estadísticas:", stats);
    console.log("Fibonacci(10):", fibonacci(10));
    console.log("Descuento compuesto [10%, 5%] sobre S/100:", calcularDescuentoCompuesto(100, [10, 5]));
  }
});
