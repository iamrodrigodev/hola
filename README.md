# iamrodrigo.dev

Portafolio estático de una página. Usa Node 24.15 o posterior, npm y Chrome para las pruebas.

## Instalación y desarrollo

```sh
npm ci
npm ci --prefix tools/astro
npm run dev
```

Ejecuta `npm run verify` antes de publicar. Comprueba formato y lint, tipos, compilación, pruebas de accesibilidad y navegación en Chrome y auditorías de npm. Usa `npm run format` para aplicar formato y correcciones seguras.

## Estructura

- `src/pages/index.astro` compone la página. El layout contiene metadatos, encabezado y pie.
- `src/profile.ts` centraliza identidad, redes y tecnologías. SocialLink admite variantes de botón y texto.
- `src/scripts` separa navegación, filtros y animaciones. Motion usa la API DOM de Framer Motion y respeta la preferencia de movimiento reducido.
- `src/icons.ts` solo admite iconos del paquete local. No pases HTML externo a set:html.

## Validación

TypeScript 7 revisa los módulos propios y pruebas con tsconfig.strict.json y skipLibCheck desactivado. La configuración de Astro omite la comprobación interna de declaraciones generadas incompatibles. El verificador de plantillas se instala aparte en tools/astro con TypeScript 6 por compatibilidad con @astrojs/check 0.9.12. Los diagnósticos de nivel hint también detienen la comprobación.

Biome usa el preset all y detiene la validación ante advertencias. Los avisos informativos de estilo no bloquean. Prettier formatea las plantillas. Se permiten los atributos de Astro y se exceptúa la detección de script síncrono del layout porque Astro lo convierte en módulo externo. Las pruebas verifican que no haya scripts en línea.

La resolución de css-what se fija en 8.1.0 para evitar las versiones vulnerables indirectas de SVGO. Revisar la excepción al actualizar Astro.

## Azure Static Web Apps

Compila con npm run build y publica solo dist. El archivo public/staticwebapp.config.json se copia a la raíz del resultado. Las pruebas inyectan sus cabeceras globales en Chrome. El servidor local de Astro por sí solo no las aplica. Tras publicar, verifica las respuestas HTTPS de la raíz y de un recurso de /_astro/ en Azure. La caché inmutable está reservada a archivos con hash.

Esta configuración no crea recursos ni administra permisos de la suscripción. Mantén las credenciales de despliegue fuera del repositorio y de las variables públicas del cliente.

## Docker

Desde la raíz del proyecto, con Docker y BuildKit activos, ejecuta los siguientes comandos.

```sh
docker build -t iamrodrigo-dev:local .
docker run --rm --read-only --tmpfs /tmp:rw,noexec,nosuid,nodev,size=16m --cap-drop=ALL --security-opt=no-new-privileges -p 127.0.0.1:8080:8080 iamrodrigo-dev:local
```

Abre http://127.0.0.1:8080 y detén el servidor con Ctrl+C. No requiere variables de entorno ni archivos .env. La instalación necesita acceso al registro de npm. La compilación de Astro se ejecuta sin red.

Nginx sirve HTTP en el puerto 8080. En producción, configura TLS, redirección HTTPS y HSTS en el proxy de entrada. La política de Nginx se define en nginx.conf y es independiente de Azure Static Web Apps. Al modificar las cabeceras, revisa ambas configuraciones.

Actualiza periódicamente los digest de las imágenes base y vuelve a probar la compilación. Ejecuta npm run verify antes de publicar, ya que la construcción de la imagen solo compila los recursos estáticos.
