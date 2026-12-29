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
- `js/catalogo.js`: secciones, palabras clave e interpretación de cantidades.
- `js/almacen.js`: guardado de los productos.
- `js/ilustraciones.js`: dibujos, color de fondo y palabras que los activan.
- `js/app.js`: pantalla y acciones.

Es HTML, CSS y JavaScript sin framework ni paso de compilación.

## Pruebas

```
npm install
npx playwright install chromium
npm test
```
