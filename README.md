# A la bolsa

Lista de la compra para el móvil. El objetivo final es que todos los móviles de casa compartan la misma lista.

## Cómo se trabaja

- `main`: versiones estables.
- `developer`: integración. Solo recibe cambios mediante pull request, nunca commits directos.
- Cada cambio parte de una issue: una historia de usuario con criterios de aceptación.
- Cada issue tiene su rama (`feature/<número>-<tema>`) creada desde `developer` y su pull request hacia `developer`.

## Pruebas

```
npm install
npx playwright install chromium
npm test
```
