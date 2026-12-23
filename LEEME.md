# Dulce Gracia · web y tienda con panel

Web de repostería en estilo pop, con varias páginas: inicio, tienda, ficha de producto, tarta a medida, celebraciones, nosotros, contacto, cesta, preguntas frecuentes y 4 páginas legales. Tiene un panel de administración en `/admin`.

## Probarla en tu ordenador

1. Instala **Node.js**, versión «LTS», desde nodejs.org. Es un programa gratuito y oficial que hace funcionar el servidor de la web.
2. Abre una terminal dentro de esta carpeta:
   - **Windows**: en la carpeta, haz clic derecho y elige «Abrir en Terminal».
   - **Mac**: haz clic derecho sobre la carpeta y elige «Nuevo terminal en la carpeta».
3. Escribe `npm install` y pulsa Intro. Esto descarga una sola pieza, **nodemailer**, que sirve para enviar los emails. Solo hay que hacerlo una vez.
4. Escribe `npm start` y pulsa Intro.
5. Abre en el navegador:
   - la web: http://localhost:4190
   - el panel: http://localhost:4190/admin
6. La primera contraseña del panel está en `datos/CLAVE-INICIAL.txt`. Cámbiala en el panel, en **Cuenta**. Al cambiarla, ese archivo se borra solo.

Para parar la web, pulsa Ctrl + C en la terminal.

## Qué se cambia desde el panel

- Pedidos, presupuestos y mensajes:
  - cambiar el estado de cada uno;
  - añadir notas que solo ves tú;
  - contactar al cliente por WhatsApp, por teléfono o por email;
  - imprimir un pedido;
  - descargar los pedidos en Excel.
- La web cambia de apartado sin recargar (js/app.js trae solo el contenido nuevo); si algo falla, abre la página normal.
- Productos: fotos, dibujos, precios, alérgenos, favoritos y si están a la venta o no.
- Categorías, celebraciones y las opciones de la tarta a medida.
- Ajustes:
  - abrir o cerrar los pedidos;
  - días de antelación;
  - días que está cerrado el obrador;
  - precio del envío;
  - textos de la web, datos de contacto, datos legales y preguntas frecuentes.
- Avisos por email de pedidos nuevos.
- La contraseña del panel.

Todo se guarda en la carpeta `datos/`. **Haz copias de seguridad de esa carpeta**: ahí están los pedidos.

## Seguridad que ya trae

- El servidor vuelve a calcular todos los precios. Aunque alguien cambie un precio en su navegador, se cobra el precio real.
- El panel exige contraseña. Si alguien falla 5 veces, el panel se bloquea 15 minutos.
- Si alguien envía muchos formularios seguidos, el servidor lo frena.
- Los formularios llevan una trampa invisible para los robots de spam.
- La carpeta `datos/` y los archivos del servidor no se pueden abrir desde el navegador.

## Publicarla en Internet

La web necesita un hosting con **Node.js** y **disco que se conserve**, porque los pedidos se guardan en el servidor. No sirven Vercel, Netlify, GitHub Pages ni los planes gratis que borran el disco, como Render gratis. **No hay una opción gratuita fiable para una tienda que guarda pedidos.** Estas son las más sencillas:

- **Hostinger o IONOS**, con un plan que incluya «Node.js». Cuestan desde unos 3–5 € al mes y te dan también el dominio y el correo.
- **Railway** (railway.app), con un «Volume» montado en `/app/datos`. Cuesta unos 5 $ al mes.

Al publicarla:
- Pon la variable `URL_WEB=https://tudominio.es`, para que el enlace del email lleve al panel.
- Si el hosting va detrás de un proxy, pon también `DETRAS_DE_PROXY=1`.
- Si la carpeta de datos está en otro sitio, pon `CARPETA_DATOS=/ruta/a/datos`.

## Antes de abrir al público

- Rellena en el panel los **Datos legales** (titular, NIF y domicilio). La ley lo exige en una tienda online.
- En `privacidad.html`, escribe el nombre de tu hosting y de tu proveedor de correo, donde está resaltado en amarillo.
- Cambia el teléfono, el email y la dirección de ejemplo en **Ajustes**.
- Sube fotos reales de los productos: van en la carpeta img/ con el nombre de PROMPTS-FOTOS.md, o desde el panel.
- Activa los **Avisos por email** y pulsa «Enviarme un email de prueba».

## Publicar en Render (prueba gratis)

1. Entra en render.com y crea la cuenta con «Sign in with GitHub».
2. New → Web Service → elige el repositorio `almibar-web`.
3. Rellena: Runtime `Node`, Build Command `npm install`, Start Command `node server.js`, plan `Free`.
4. En «Environment Variables» añade:
   - `CLAVE_INICIAL`: la contraseña del panel que elijas tú (larga).
   - `DETRAS_DE_PROXY`: `1`
5. Pulsa «Deploy Web Service». A los pocos minutos tendrás una dirección tipo `https://dulce-gracia.onrender.com`.

En el plan gratis la web se duerme tras 15 minutos sin visitas y, al reiniciarse, pierde los pedidos y los cambios del panel.
Para clientes reales hay que pasar a un plan de pago y añadir un disco (Disks) montado en una carpeta, con la variable `CARPETA_DATOS` apuntando a ella.
