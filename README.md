# A la bolsa

Lista de la compra para el móvil. El objetivo final es que todos los móviles de casa compartan la misma lista.

## Cómo se trabaja

- `main`: versiones estables.
- `developer`: integración. Solo recibe cambios mediante pull request, nunca commits directos.
- Cada cambio parte de una issue: una historia de usuario con criterios de aceptación.
- Cada issue tiene su rama (`feature/<número>-<tema>`) creada desde `developer` y su pull request hacia `developer`.

## Código

- `index.html`: estructura de la página.
- `css/estilos.css`: diseño, colores de cada sección y modo oscuro.
- `js/productos.js`: catálogo de más de 2.000 productos por grupos, a partir de Open Food Facts.
- `js/catalogo.js`: secciones, búsqueda en el catálogo e interpretación de cantidades.
- `js/almacen.js`: guardado de los productos.
- `js/ilustraciones.js`: dibujos de productos y composición de las imágenes genéricas de cada grupo.
- `js/dibujos.js`: elige la imagen de cada producto y la prepara para mostrarla.
- `js/app.js`: pantalla y acciones.

Es HTML, CSS y JavaScript sin framework ni paso de compilación.

## Pruebas

```
npm install
npx playwright install chromium
npm test
```

## Licencias

El catálogo parte de las categorías de [Open Food Facts](https://world.openfoodfacts.org) (ODbL). Detalles de esta y de las demás en [LICENCIAS.md](LICENCIAS.md).
