# Cabecera institucional en SPARQL y QuickStatements

Este documento describe la integración de la cabecera WMCO/Instituto Caro y Cuervo en las dos aplicaciones que no son páginas de MediaWiki: WDQS (interfaz SPARQL) y QuickStatements.

## Componentes

- `extensions/CaroYCuervoTheme/assets/icc-tools-header.js`: crea la cabecera común en JavaScript sin depender de MediaWiki. Añade el enlace a Gov.co, la marca del Instituto, Wikibase WMCO y enlaces a Wikibase, SPARQL, QuickStatements, crear elementos/propiedades y buscar.
- `extensions/CaroYCuervoTheme/assets/icc-tools-header.css`: estilos y adaptación a pantallas estrechas. Carga los logotipos y la franja desde los recursos ya existentes de `CaroYCuervoTheme`.
- `config/wdqs-frontend-nginx.conf`: plantilla de Nginx para WDQS. `sub_filter` añade el script antes de `</head>` en el HTML de la aplicación.
- `config/quickstatements-index.html`: copia del `index.html` distribuido por la imagen de QuickStatements, con un `<script defer>` adicional para cargar la cabecera.
- `compose.yaml`: monta la plantilla de Nginx en `/templates/nginx-default.conf.template` y el HTML modificado en QuickStatements. El entrypoint de WDQS genera `/etc/nginx/conf.d/default.conf` a partir de la plantilla; no montar directamente sobre ese archivo porque el entrypoint lo sobrescribe al iniciar.

El JavaScript y CSS compartidos se sirven desde la ruta pública de la extensión en MediaWiki: `/w/extensions/CaroYCuervoTheme/assets/`. Así no se duplican en las otras imágenes.

## Aplicación local

Desde la raíz del proyecto:

```bash
docker compose config --quiet
docker compose up -d --no-deps wdqs-frontend quickstatements
```

La primera orden valida Compose. La segunda recrea únicamente los dos servicios personalizados.

## Comprobaciones

```bash
# La página de WDQS contiene la inyección del script.
curl -fsS http://localhost:8834/ | grep -F 'icc-tools-header.js'

# QuickStatements carga el mismo script.
curl -fsS http://localhost:8080/tools/quickstatements/ | grep -F 'icc-tools-header.js'

# El JS y su CSS compartido están disponibles desde MediaWiki.
curl -fsSI http://localhost:8080/w/extensions/CaroYCuervoTheme/assets/icc-tools-header.js
curl -fsSI http://localhost:8080/w/extensions/CaroYCuervoTheme/assets/icc-tools-header.css

# Comprobación funcional básica de SPARQL.
curl -fsSG -H 'Accept: application/sparql-results+json' \
  --data-urlencode 'query=ASK {}' http://localhost:8834/sparql

# Estado de los servicios.
docker compose ps
```

Verificar en navegador http://localhost:8834/ y http://localhost:8080/tools/quickstatements/: debe aparecer la franja Gov.co, la marca institucional y los enlaces, sin ocultar la interfaz original de cada aplicación.

## Actualizar la imagen de QuickStatements

`config/quickstatements-index.html` conserva el HTML de la imagen usada al preparar el tema. Si se cambia o actualiza `wikibase/quickstatements:1`, compara el nuevo HTML con el archivo versionado y reaplica la inclusión del script dentro de `<head>`:

```html
<script defer src="/w/extensions/CaroYCuervoTheme/assets/icc-tools-header.js"></script>
```

No reemplazar el HTML completo sin comprobar que conserva el enrutamiento Vue, sus recursos, y las rutas OAuth/API.

## Preparar y subir los cambios a GitHub

Revisar primero que no se incluya `.env` ni `data/` (son locales y contienen datos/credenciales):

```bash
git status --short
git diff --check
docker compose config --quiet
```

Añadir solo los archivos del cambio:

```bash
git add compose.yaml \
  config/wdqs-frontend-nginx.conf \
  config/quickstatements-index.html \
  extensions/CaroYCuervoTheme/assets/icc-tools-header.js \
  extensions/CaroYCuervoTheme/assets/icc-tools-header.css \
  docs/cabecera-sparql-quickstatements.md \
  README.md

git diff --cached --stat
git diff --cached --check
git commit -m "feat: aplicar cabecera institucional en SPARQL y QuickStatements"
```

La copia local está en la rama `personalizacion-icc`. En este equipo, `origin` apunta a `https://github.com/Noisk8/wikibase.git`. Si el destino de publicación es el repositorio del diseño `https://github.com/WMCO-C0/wikibase-ICC`, añadirlo como remoto separado (si tienes permiso de escritura) y subir la rama:

```bash
git remote add wmco https://github.com/WMCO-C0/wikibase-ICC.git
git push -u wmco personalizacion-icc
```

Si el remoto `wmco` ya existe, omite `git remote add` y verifica primero `git remote -v`. No cambiar `origin` ni hacer `git push --force` para esta publicación.
