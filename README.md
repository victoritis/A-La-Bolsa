# A la bolsa

Lista de la compra para el móvil. El objetivo final es que todos los móviles de casa compartan la misma lista.

## Pantallas

Al entrar se ve la cesta. «Añadir a la cesta» abre un apartado para meter varios productos seguidos: se escribe cada uno, se indican unidades y litros o kilos si hace falta y, al confirmar, pasan todos a la cesta. Solo se sugiere lo que ya se ha añadido alguna vez.

En la cesta, tocar un producto lo selecciona, y «Marcar como comprados» lo saca de ella tras pedir confirmación. Los tres puntos sirven para cambiarlo o quitarlo.

| Cesta | Añadir: últimos añadidos | Añadir: al escribir |
|---|---|---|
| ![Cesta](docs/capturas/1-cesta.jpg) | ![Últimos añadidos](docs/capturas/2-anadir.jpg) | ![Sugerencias al escribir](docs/capturas/3-buscar.jpg) |
| **Añadir: cantidad** | **Añadir: confirmar** | **Productos seleccionados** |
| ![Unidades y litros](docs/capturas/4-cantidad.jpg) | ![Varios productos por confirmar](docs/capturas/5-confirmar.jpg) | ![Productos seleccionados](docs/capturas/6-seleccion.jpg) |
| **Marcar como comprados** | **Editar** | **Modo oscuro** |
| ![Confirmación](docs/capturas/7-comprados.jpg) | ![Editar producto](docs/capturas/8-editar.jpg) | ![Modo oscuro](docs/capturas/10-oscuro.jpg) |
| **Cesta vacía** | | |
| ![Cesta vacía](docs/capturas/9-vacia.jpg) | | |

En el ordenador:

![Vista de ordenador](docs/capturas/11-ordenador.jpg)

`npm run capturas` las vuelve a generar.

## Cómo se trabaja

- `main`: versiones estables.
- `developer`: integración. Solo recibe cambios mediante pull request, nunca commits directos.
- Cada cambio parte de una issue: una historia de usuario con criterios de aceptación.
- Cada issue tiene su rama (`feature/<número>-<tema>`) creada desde `developer` y su pull request hacia `developer`.

## Código

- `index.html`: estructura de la página.
- `css/estilos.css`: diseño, colores de cada sección y modo oscuro.
- `js/productos.js`: diccionario de más de 2.000 productos por grupos, a partir de Open Food Facts. No se muestra: da sección e imagen a lo que se escribe.
- `js/catalogo.js`: secciones, reconocimiento de productos e interpretación de cantidades.
- `js/almacen.js`: guardado de los productos. Los cambios esperan en una cola que aguanta cortes de conexión y cierres de la página.
- `js/ilustraciones.js`: qué ilustración corresponde a cada producto.
- `img/`: las ilustraciones, un archivo por producto (`productos`) y otro genérico por grupo (`grupos`). Solo se descargan las que se ven.
- `js/app.js`: pantalla y acciones.

Es HTML, CSS y JavaScript sin framework ni paso de compilación.

## Pruebas

```
npm install
npx playwright install chromium --only-shell
npm test
```

## Licencias

El diccionario parte de las categorías de [Open Food Facts](https://world.openfoodfacts.org) (ODbL). Detalles de esta y de las demás en [LICENCIAS.md](LICENCIAS.md).
