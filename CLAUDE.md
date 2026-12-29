# Normas del proyecto

- Idioma de la aplicación, issues, commits y pull requests: español.
- Antes de cambiar nada, crea una issue: historia de usuario ("Como… quiero… para…") con criterios de aceptación. Ambos breves: una frase y de 2 a 4 criterios de una línea.
- Una rama por issue, `feature/<número>-<tema>`, creada desde `developer` actualizado.
- Un pull request por issue hacia `developer`. No hagas commits directos en `developer`.
- El propietario ha autorizado a Claude a fusionar estos pull requests en `developer` sin su revisión, una vez comprobados los criterios y pasadas las pruebas.
- Tras fusionar, cierra la issue: GitHub solo las cierra solas al fusionar en la rama por defecto.
- El repositorio es público: nada de claves, datos personales ni enlaces privados.
- Si cambia la interfaz, ejecuta `npm run capturas`, incluye las imágenes en el pull request y envía al propietario las que hayan cambiado: suele revisarlo desde el móvil.
