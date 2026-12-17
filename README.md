# Jardín en 3D para pasear

Un jardín en primera persona hecho con [Three.js](https://threejs.org/): ocho parcelas de flores alrededor de una plaza con fuente, para recorrer a pie desde el navegador del móvil o del ordenador.

Ábrelo en vivo: https://juanjodz1.github.io/Jardin-3d/

También está publicado en Claude: https://claude.ai/artifact/RQPwKPLf8STxo3X482NGd8

## Qué tiene

- **Ocho parcelas:** campo de tulipanes, girasoles y lavanda, prado silvestre, estanque con lotos y peces koi, rosaleda, rincón tropical, lirios y hortensias, dalias y camelias.
- **Tu ramo:** toca una flor, pulsa «Añadir a mi ramo» y ármalo con una dedicatoria. El botón «Enviar este ramo» genera un enlace a esta página de GitHub Pages (`#ramo-…`) que abre el mismo ramo a quien lo reciba. La dirección está en `JARDIN.enlace`, dentro de `build.js`.
- **Paseo automático** por todas las parcelas y **mapa** para ir caminando a cada una.
- **Día, atardecer y noche:** farolas que se encienden una a una, luciérnagas, fuente iluminada y estrellas fugaces.
- **Clima:** lluvia con charcos, o viento con pétalos de cerezo.
- **Mariposas y abejas:** las mariposas se quedan si te acercas despacio y se pueden fotografiar.
- **Álbum de flores (39),** notas escondidas en cada parcela, una llave dorada y un **invernadero secreto** tras la puerta del seto.
- **Bancos** para sentarse y ver pasar el día.

## Cómo está hecho

| Archivo | Qué es |
|---|---|
| `index.html` | El jardín ya construido: ábrelo directamente en el navegador. |
| `jardin3d_tpl.html` | La plantilla: escena, controles, interfaz y toda la lógica. |
| `build.js` | La configuración del jardín (parcelas, flores, frases, notas) y el script que genera `index.html`. |
| `lib.js` | El motor de pétalos compartido (formas y colores de cada tipo de flor). |
| `template.html` | El motor del ramo animado en 2D que se abre al armar tu ramo. |

Para cambiar textos, flores o notas, edita `build.js` y vuelve a generar la página:

```sh
node build.js
```

Necesita conexión a internet al abrirse, para cargar Three.js (r128) desde cdnjs y las fuentes de Google Fonts.

El progreso del álbum, la llave y la puerta abierta se guardan solo en el navegador de cada persona (`localStorage`).
