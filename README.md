# A la bolsa

Lista de la compra para el móvil. El objetivo final es que todos los móviles de casa compartan la misma lista.

## Pantallas

Hay una pantalla principal y dos paneles que se abren sobre ella: «Añadir» y «Editar producto».

| Lista | Carro y resumen | Lista vacía |
|---|---|---|
| ![Lista de la compra](docs/capturas/1-lista.jpg) | ![Carro y resumen](docs/capturas/2-carro.jpg) | ![Lista vacía](docs/capturas/8-vacia.jpg) |
| **Añadir: recientes** | **Añadir: buscar** | **Añadir: secciones** |
| ![Últimos añadidos](docs/capturas/3-recientes.jpg) | ![Búsqueda](docs/capturas/4-buscar.jpg) | ![Secciones](docs/capturas/5-secciones.jpg) |
| **Añadir: productos** | **Editar** | **Modo oscuro** |
| ![Productos de una sección](docs/capturas/6-productos.jpg) | ![Editar producto](docs/capturas/7-editar.jpg) | ![Modo oscuro](docs/capturas/9-oscuro.jpg) |

En el ordenador:

![Vista de ordenador](docs/capturas/10-ordenador.jpg)

`npm run capturas` las vuelve a generar.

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
npx playwright install chromium --only-shell
npm test
```

## Licencias

El catálogo parte de las categorías de [Open Food Facts](https://world.openfoodfacts.org) (ODbL). Detalles de esta y de las demás en [LICENCIAS.md](LICENCIAS.md).
