# CuentaHogar: cómo ponerla en el celular de tu mamá

## Cuál es la mejor forma de instalarla

| Opción | Lo bueno | Lo malo |
|---|---|---|
| **A. App web instalable (PWA) en GitHub Pages + «Instalar» desde Chrome** (recomendada) | Gratis, sin firmar nada ni permisos raros. En Android con Chrome queda como una app de verdad: ícono propio, aparece en el cajón de apps y en Ajustes del teléfono, abre sin barra de navegador y funciona sin internet. Las mejoras le llegan solas. | Hay que subir los archivos a GitHub una vez. |
| B. Convertirla en APK con PWABuilder o Bubblewrap | Se instala desde un archivo .apk. | Igual necesita la página publicada en internet. Hay que firmar el APK y guardar la llave, subir un archivo de verificación al sitio, y en el celular de ella permitir «instalar apps de fuentes desconocidas». Cada mejora exige un APK nuevo. Los datos quedan igual de guardados que en la opción A. |
| C. Otro hosting gratuito (Netlify, Cloudflare Pages…) | Funciona igual que la A. | Hay que abrir otra cuenta; tú ya tienes GitHub. |

**Recomendación: la opción A.** La B da más trabajo y más riesgo sin ninguna ventaja para una sola persona.

Requisito: el celular de ella debe tener **Google Chrome**. Si es un teléfono con servicios de Google (casi todos los Android salvo los Huawei recientes), Chrome la instala como app completa. Si no los tiene, queda como un acceso directo en la pantalla de inicio, que también funciona.

---

## Parte 1. Publicarla gratis en GitHub Pages (una sola vez)

### Desde el computador (lo más fácil)

1. Descomprime **cuentahogar.zip** en una carpeta. Verás 7 archivos: `index.html`, `calc.js`, `sw.js`, `manifest.webmanifest`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`.
2. Entra a **github.com** con tu cuenta.
3. Arriba a la derecha toca **+** → **New repository**.
4. En **Repository name** escribe `mis-cuentas` (en minúsculas y sin espacios).
5. Marca **Public**. GitHub Pages gratis solo funciona con repositorios públicos. Ahí solo queda el código; los gastos de tu mamá nunca se suben, viven en su celular.
6. Toca **Create repository**.
7. En la página que aparece, toca el enlace **uploading an existing file**.
8. Arrastra los **7 archivos** (no la carpeta, los archivos sueltos) y espera a que carguen.
9. Abajo toca **Commit changes**.
10. Arriba en el repositorio toca **Settings** → en el menú de la izquierda **Pages**.
11. En **Source** elige **Deploy from a branch**. En **Branch** elige **main** y **/ (root)**. Toca **Save**.
12. Espera 1 o 2 minutos y recarga esa página. Arriba aparecerá: *Your site is live at* `https://TU-USUARIO.github.io/mis-cuentas/`. Esa es la dirección de la app.
13. Ábrela en tu celular para comprobar que carga.

### Si solo tienes el celular

Se puede, con Chrome del celular:

1. Descomprime el zip con la app de archivos del teléfono (Files de Google lo hace: toca el zip → **Extraer**).
2. Entra a github.com en Chrome. Si algún botón no aparece, abre el menú **⋮** y marca **Sitio de escritorio**.
3. Sigue los mismos pasos 3 a 12. En el paso 8, toca **choose your files** y selecciona los 7 archivos.

---

## Parte 2. Instalarla en el celular de ella

1. En el celular de ella abre **Chrome** (no otro navegador) y escribe la dirección `https://TU-USUARIO.github.io/mis-cuentas/`.
2. Espera a que cargue la primera vez con internet.
3. Toca el menú **⋮** (arriba a la derecha) → **Instalar aplicación** o **Agregar a la pantalla principal** → **Instalar**.
4. Aparece el ícono en la pantalla de inicio. Déjalo en la primera pantalla, donde ella lo vea siempre.
5. Ábrela desde el ícono (ya no desde Chrome). Desde ahí funciona sin internet.
6. Antes de dársela: en **Ajustes** elige el **tamaño de la letra** que ella lea cómodo y, si van a usar fondos, créalos juntos.

### Si al abrirla sale "CuentaHogar se detuvo" (celulares viejos)

En algunos celulares con Android 7 u 8 (por ejemplo, el Samsung Galaxy J7 de 2017), la app instalada se cierra apenas se abre. La falla es de esa versión de Chrome al crear la app, no de los datos. En ese caso se usa un acceso directo común, que abre CuentaHogar dentro de Chrome y funciona igual, también sin internet:

1. Quita la app que falla **desde Ajustes**, no solo el ícono: **Ajustes del teléfono → Aplicaciones → CuentaHogar → Desinstalar**. Verifica que CuentaHogar ya no esté en esa lista. Mientras esa app siga instalada, cualquier ícono o enlace a la dirección de CuentaHogar la abre a ella y se vuelve a cerrar. Después quita también el ícono de la pantalla de inicio (dejar el dedo encima → **Quitar** o **Eliminar acceso directo**).
2. En Chrome abre esta dirección exacta: `https://luimanitru.github.io/mis-cuentas/?acceso=1`
3. Menú **⋮** → **Agregar a la pantalla principal** → **Agregar**. El ícono queda en la pantalla de inicio.
4. Ábrela desde ese ícono. Se ve con la barra de Chrome arriba; es normal.

Con `?acceso=1` la app no se ofrece para instalar, así que Chrome hace un acceso directo y no una app aparte.

El ícono bueno es el que trae el logo pequeño de Chrome en una esquina. Si aparece sin ese logo, Chrome volvió a crear la app: repite el paso 1.

**Otra opción: Samsung Internet.** Abre la misma dirección en Samsung Internet → menú → **Agregar página a** → **Pantalla de inicio**. Si ese navegador es demasiado antiguo, CuentaHogar lo dice en pantalla en vez de quedar en blanco; en ese caso usa Chrome.

### Si se instaló pero no aparece el ícono

1. Busca **CuentaHogar** en el cajón de aplicaciones (deslizando hacia arriba) o en **Ajustes del teléfono → Aplicaciones**. Si está, arrástrala a la pantalla de inicio.
2. En Xiaomi, Honor, Huawei y otros, el teléfono puede impedir que Chrome ponga íconos: **Ajustes del teléfono → Aplicaciones → Chrome → Permisos** y activa **Accesos directos en la pantalla de inicio** (o "Crear accesos directos"). Luego vuelve a instalarla desde Chrome.
3. Si no aparece en ninguna parte, la instalación no terminó: usa el acceso directo de la sección anterior.

---

## Parte 3. Cómo se usa (para explicarle a ella)

- **Anotar un gasto:** escribe el valor con los números grandes → **Siguiente** → toca la categoría. Listo. Si se equivocó, toca **Deshacer** en el aviso de abajo.
- **Anotar hablando:** toca **Decirlo hablando** y dice, por ejemplo, "gasté veinte mil en mercado", "pagué la luz 85 mil" o "recibí cincuenta mil de mi hijo". La app muestra lo que entendió (gasto o ingreso, valor, categoría, fondo, detalle y fecha; entiende "ayer" y "antier") y solo guarda cuando ella toca **Guardar**. Si algo quedó mal, lo corrige ahí mismo o toca **Repetir**. Necesita internet, porque el reconocimiento de voz es el de Google en Chrome; la primera vez Chrome pide permiso para el micrófono y hay que darle **Permitir**. Si el celular no lo permite, el botón no aparece.
- **Detalle (si quiere):** antes de tocar la categoría puede escribir qué compró ("arroz y huevos", "recibo de la luz"). La app le sugiere lo que ya ha escrito.
- **Ingreso:** arriba cambia **Gasto** por **Ingreso** cuando le entre plata (dinero que recibe, ayuda familiar…).
- **Más opciones:** cambiar la fecha o marcar **Se paga cada mes** (arriendo, servicios). Esos pagos aparecen luego en Anotar con un botón para registrarlos con un toque.
- **Movimientos:** la lista del mes. Tocar uno permite corregirlo, cambiarle el detalle o el fondo, anotarlo otra vez hoy o borrarlo. Arriba hay un **buscador** que busca en todos los meses.
- **Resumen**, todo en frases sencillas: cuánto lleva gastado, cómo va frente al mes pasado, con cuánto terminará el mes si sigue igual, la semana, en qué se le fue la plata, los presupuestos con semáforo, lo que entró frente a lo que salió y los últimos 6 meses.

### Fondos (opcional)

Un fondo es como un sobre: por ejemplo **Mercado**, **Servicios**, **Ahorro**.

1. En **Ajustes → Fondos → Crear un fondo**: nombre y cuánta plata pone en él.
2. Al anotar, debajo del detalle aparece **¿De qué fondo sale?** (o **¿A qué fondo entra?** en los ingresos):
   - **El de siempre** (viene marcado): la app usa el fondo que ella usó la última vez con esa categoría; la primera vez, el fondo que se llame igual que la categoría o el primero.
   - Puede tocar otro fondo, o **Ninguno**.
3. El aviso le dice: «Salió de Mercado: le quedan $X».
4. Aparece la pestaña **Fondos** abajo: el total y cuánto queda en cada uno. Verde va bien, amarillo le queda poco para lo que gasta, rojo quedó debiendo.
5. **Pasar plata de un fondo a otro**: por ejemplo, cuando le entra plata al fondo Ahorro, puede repartirla a Mercado y Servicios.
6. Tocar un fondo permite ver sus movimientos, cambiarle el nombre o **corregir cuánto tiene** si no cuadra con la plata real.

Si no crea fondos, no aparece nada de esto.

### Ajustes, por secciones

- **Para usted:** el nombre con que la app la saluda, el tamaño de la letra y «Mostrar primero las categorías que más uso».
- **Fondos:** crear y ver los fondos.
- **Categorías y pagos:** cambiar nombre, dibujo o presupuesto de cada categoría, subirla o bajarla de puesto, esconderla, y ver los pagos de cada mes.
- **Copias y datos:** enviar o guardar la copia, restaurarla, descargar para Excel, cada cuánto recordar la copia (cada semana, cada mes o nunca) y **Borrar todo** (pide confirmar dos veces).
- **Ayuda:** cómo se usa en 6 pasos y la bienvenida otra vez. Al abrir la app aparece por un momento la bienvenida con el logo (y el nombre de ella, si lo puso en Ajustes); se va sola o al tocarla. Arriba, en todas las pestañas, está el saludo con la fecha.

Lo que la app no trae, y por qué:
- **Recordatorio diario con notificación:** una app web instalada no puede programar avisos diarios sin un servidor. Lo más sencillo es una alarma diaria en el Reloj del celular, por ejemplo a las 8 p. m., que diga «Anotar gastos».
- **Clave o PIN:** si ella la olvida, no podría entrar a sus cuentas, y los datos igual quedan dentro de Chrome. El bloqueo de pantalla del celular ya protege la app.
- **Día de inicio del mes distinto al 1:** cambiaría todos los cálculos del resumen; se puede agregar después si hace falta.

---

## Parte 4. El logo

La app trae su propio logo: una casita con una moneda, en los colores de la app. Los archivos `logo.svg` (para imprimir o agrandar sin que se pixele) y `logo-1024.png` están en la misma carpeta; no hace falta subirlos a GitHub.

## Parte 5. Copias de seguridad (importante)

Los datos viven solo en el celular de ella, dentro de Chrome. Se pueden perder si:
- se borran los datos de Chrome o de la app desde Ajustes del teléfono,
- se desinstala la app,
- cambia de celular.

Para cuidarlos:
- **Copia en un toque:** cuando toca hacer copia, abajo en Anotar aparece una línea pequeña con el botón **Hacer copia**. Si toca la **✕**, no vuelve a salir hasta el siguiente recordatorio. El botón **Hacer copia** abre la hoja de compartir del celular: ella elige WhatsApp (por ejemplo, el chat contigo), Drive o correo, y listo. También está en **Ajustes → Enviar copia**. Si el celular no deja compartir, la copia se guarda en Descargas.
- **Celular nuevo o datos perdidos:** instala la app igual (Parte 2), descarga el archivo de la copia desde WhatsApp o Drive y en **Ajustes → Restaurar una copia** elígelo. Antes de reemplazar, la app dice de qué fecha es la copia y cuántos registros tiene, y después del cambio deja **Deshacer** unos segundos por si fue un error.
- **Que Chrome no los borre:** la app le pide a Chrome guardar los datos de forma protegida, para que no los borre cuando el celular se queda sin espacio. En **Ajustes → Copias y datos** dice si Chrome lo concedió. Instalada como app (Parte 2), casi siempre lo concede. Aun así no reemplaza la copia: si borran los datos de Chrome a mano o cambia de celular, solo la copia los salva.
- **Descargar para Excel** genera un `.csv` que abre en Excel o Google Sheets.

---

## Parte 6. Si después cambias algo de la app

1. En el repositorio de GitHub toca **Add file → Upload files** y sube los archivos nuevos (reemplazan a los viejos).
2. En `sw.js` cambia `cuentahogar-v13` por el siguiente número (`v14`, `v15`…). Sin esto el celular sigue mostrando la versión guardada.
3. El celular de ella toma la versión nueva la segunda vez que abra la app. Sus datos no se tocan.
