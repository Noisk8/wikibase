# Cabecera del Instituto Caro y Cuervo para Vector 2022

El módulo se carga mediante BeforePageDisplay. Conserva el formulario, el campo de búsqueda, las sugerencias y los controles de sesión de Vector. Al cargar JavaScript sustituye el enlace visual de marca y añade navegación alrededor de la cabecera. Con JavaScript desactivado se utiliza la cabecera original.

## Archivos

    CaroYCuervoTheme/
      extension.json
      Hooks.php
      header.js
      header.css
      assets/
        gov-co.png
        icc.png
        franja.png
        search.svg
      config/menu.json
      i18n/en.json
      i18n/es.json
      README.md

## Referencia y configuración

La franja, el sello y el logotipo Gov.co provienen de recortes de la segunda captura entregada. El azul #3666cc y el gris #edeef0 se muestrearon en ella. La tipografía es una aproximación. Los tokens de acento y azul secundario son provisionales. El blanco sobre el azul tiene una relación de contraste de aproximadamente 5.4:1. Los originales y la guía de uso de marca quedan pendientes. La condición de entidad pública no acredita una licencia abierta de los logos.

En config/menu.json se pueden cambiar portal, logoDestination, government, logos e items. Cada imagen se resuelve desde assets/. Se puede añadir el logo Colombia Potencia de Vida a logos cuando esté disponible. La captura solo muestra el sello del Instituto. El valor @wiki usa el enlace real de portada de Vector. Los enlaces de menú admiten path, label, target y children anidados. La estructura y las rutas institucionales son provisionales hasta cotejar el HTML oficial, incluidos los destinos en pestaña nueva. Revisarlas antes de publicar.

## Instalación y caché

Desde la raíz del proyecto, aplicar los montajes de compose.yaml a ambos servicios:

    docker compose config --quiet
    docker compose up -d --no-deps wikibase jobrunner
    docker compose ps

data/config/LocalSettings.php carga la extensión si el montaje existe. La misma instrucción figura en interfaz/LocalSettings.example.php. Comprobar Especial:Versión y abrir la portada con el skin Vector 2022. La extensión carece de tablas. Para una actualización general de la instalación que requiera migraciones, hacer una copia de seguridad y ejecutar:

    docker compose exec -T wikibase php maintenance/run.php update

Después de editar JS, CSS o JSON, abrir la portada con ?debug=true y recargar sin caché. Verificar en la red del navegador que load.php entrega el módulo ext.caroYCuervo.header. Para invalidar las cachés de la instalación tras un despliegue, configurar temporalmente en LocalSettings.php un valor de $wgCacheEpoch con la fecha UTC del despliegue en formato YYYYMMDDHHMMSS. Restaurar la navegación normal sin debug para comprobar el resultado.

## Reversión

Retirar el bloque wfLoadExtension de data/config/LocalSettings.php y de su plantilla. Retirar únicamente los dos montajes de CaroYCuervoTheme en compose.yaml y recrear wikibase y jobrunner con el mismo comando. Conservar los volúmenes de datos.

## Pruebas de aceptación en la instancia

- Escritorio, tablet y móvil a 320, 576, 768, 992 y 1200 px. Comprobar búsqueda, logos, menú y ausencia de desplazamiento horizontal.
- Con Tab, Mayús+Tab, Intro, Espacio y Escape, usar el salto al contenido y abrir/cerrar los tres niveles. Con lector de pantalla comprobar nombres, orden de foco y estados expandidos.
- Probar contraste y tamaños de letra, recargar y verificar persistencia. Medir texto y foco en ambos modos. Verificar zoom al 200 %.
- Como visitante y como administrador, usar inicio de sesión, menú personal, búsqueda con sugerencias, envío a Especial:Buscar y pestañas.
- Abrir Item y Property, editar una declaración de prueba, cancelar y guardar. Probar edición de código, VisualEditor y páginas especiales.
- Recorrer todos los destinos y cotejar rutas, submenús y target con el portal. Falta validar accesibilidad con navegador y tecnología de asistencia antes de afirmar conformidad AA.
