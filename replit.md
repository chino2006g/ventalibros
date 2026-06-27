# BookVerse — Tienda Virtual de Libros

Una librería virtual completa construida con HTML5, CSS3 y JavaScript puro (ES6+). Diseñada para hosting estático (Somee/IIS) y compatible con Replit.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — inicia el servidor Express que sirve el sitio estático (puerto 5000)
- Los archivos estáticos están en `artifacts/api-server/public/`
- Para Somee: subir `index.html`, `styles.css`, `script.js` y la carpeta `img/` vía FTP

## Stack

- **Frontend**: HTML5, CSS3, JavaScript ES6+ puro (sin frameworks)
- **Servidor (solo Replit)**: Express 5 sirviendo archivos estáticos
- **Persistencia**: localStorage para el carrito
- **Hosting objetivo**: Somee (IIS) / cualquier hosting estático

## Estructura de archivos

```
artifacts/api-server/public/
├── index.html      ← Página principal (único archivo HTML)
├── styles.css      ← Todos los estilos (responsive, animaciones)
├── script.js       ← Toda la lógica JS (22 conceptos cubiertos)
└── img/            ← Carpeta para imágenes (portadas SVG generadas por JS)
```

## Funcionalidades implementadas

- Navbar fija con menú responsive (hamburguesa)
- Hero section con estadísticas animadas
- 9 categorías de géneros con filtro visual
- Catálogo de 22 libros con portadas SVG generadas dinámicamente
- Búsqueda en tiempo real por título/autor (con debounce)
- Filtros por género, precio y autor
- Ordenamiento (precio, nombre, rating)
- Carrito completo: agregar, eliminar, cambiar cantidad, vaciar
- Cálculo de subtotal, IGV (18%) y total
- LocalStorage para persistir el carrito
- Sección de ofertas con contador regresivo
- Formulario de contacto con validaciones JS
- Notificaciones toast animadas
- Botón scroll-to-top
- Diseño 100% responsive

## Conceptos de JavaScript cubiertos (evaluación)

1. Valores, tipos de datos y operadores
2. Estructuras de control (if, else, switch, for, while, do-while)
3. Funciones (normales, flecha, recursivas, orden superior, debounce)
4. Objetos
5. Arrays con map, filter, reduce, find, some, every, sort
6. Clases con encapsulamiento (Producto, Libro, LibroOferta, LibroPremium)
7. Herencia (Libro → Producto, LibroOferta → Libro, LibroPremium → Libro)
8. Polimorfismo (calcularPrecioFinal())
9. Prototipos (Array.prototype, String.prototype, Number.prototype)
10. Map de JavaScript (carrito usa Map<id, item>)
11. DOM manipulation completa
12. Eventos (click, submit, input, keyup, keydown, focus, blur, change, load, scroll)
13. Temporizadores (setTimeout, setInterval)
14. Propagación (capturing con `true`, bubbling, stopPropagation)
15. addEventListener en todo el proyecto

## Despliegue en Somee

1. Acceder a `artifacts/api-server/public/`
2. Subir `index.html`, `styles.css`, `script.js` y la carpeta `img/` mediante FTP/FileZilla
3. El sitio funciona directamente sin configuración adicional

## User preferences

- Proyecto 100% estático (sin Node.js, npm, React, Vue, TypeScript en el frontend)
- Compatible con Somee (IIS) y Replit sin cambios de código
- Rutas relativas en todos los archivos
- localStorage para persistencia
- Sin dependencias externas

## Gotchas

- Las portadas de los libros se generan como SVG data URIs desde JavaScript (no se necesitan archivos de imagen)
- El servidor Express es solo para la preview en Replit; no es necesario en Somee
- El archivo `index.html` debe ser el punto de entrada en el directorio raíz de Somee
