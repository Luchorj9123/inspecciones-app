# Recibe Seguro · App de Inspecciones (PWA)

App para diligenciar en celular/tablet las inspecciones de calidad de apartamentos
nuevos (obra gris y acabados), **con y sin señal**, con fotos, firmas digitales,
codificación interna automática, y generación de informe final en **PDF, Word y Excel**.

Está construida con lo que ya conoces: **Vite + React + TypeScript**, **Firebase**
(Auth, Firestore, Storage) y se despliega en **Vercel**. Diseñada para trabajarla
paso a paso en **Cursor**.

---

## 1. Qué incluye este proyecto

- **Login** con Firebase Auth (correo/clave) y roles `admin` / `inspector`.
- **3 plantillas reales** extraídas de tu Excel: `FI-01 Acabados (-50m²)`,
  `FI-02 Acabados (+50m²)`, `FI-03 VIS - Obra Gris` — con todos los espacios
  (Habitación, Baño, Cocina, etc.) e ítems tal cual tu formato físico.
- **Codificación interna automática**: `RS-YYYYMMDD-CONSTRUCTORA-PROYECTO-TIPO-###`
  (`src/utils/coding.ts`), generada al crear cada inspección.
- **Funciona sin señal**: Firestore guarda todo localmente (IndexedDB) y
  sincroniza solo cuando hay internet — no se pierde nada.
- **Fotos sin necesidad de plan de pago**: las fotos se comprimen en el
  celular y se guardan como texto dentro de Firestore (no se usa Firebase
  Storage, que requiere el plan Blaze). Así todo el proyecto se mantiene en
  el plan **Spark, gratis, sin tarjeta**. (Ver sección 6 para los límites de
  este enfoque y cuándo migrar a Storage).
- **Autoguardado**: cada campo que se diligencia se guarda de inmediato.
- **Firma digital** en pantalla (inspector y propietario).
- **Informe final**: botón para descargar PDF (con fotos incluidas), y exportar
  a Word/Excel editables, por si luego hay que hacer ajustes.
- **Instalable** en el celular/tablet como app (PWA) desde el navegador.

## 2. Estructura del proyecto

```
src/
  data/templates_raw.json   # datos crudos de las 3 plantillas (extraídos de tu Excel)
  data/templates.ts         # arma el checklist inicial a partir de una plantilla
  types.ts                  # modelo de datos completo (Inspeccion, Cliente, etc.)
  firebase.ts                # configuración de Firebase (con caché offline)
  context/AuthContext.tsx    # login / rol de usuario
  utils/coding.ts            # generador del código interno
  utils/offlinePhotos.ts     # guardado local de fotos + subida cuando hay señal
  utils/inspeccionesRepo.ts  # guardar/leer inspecciones en Firestore
  utils/pdfReport.ts         # genera el PDF del informe final
  utils/exportDocx.ts        # exporta a Word
  utils/exportXlsx.ts        # exporta a Excel
  components/                # ChecklistSection, PhotoCapture, SignaturePad...
  pages/                      # Login, Dashboard, NewInspection, InspectionForm, InspectionDetail
firestore.rules / storage.rules / firebase.json   # reglas de seguridad
```

## 3. Paso a paso para ponerla a andar

### Paso 1 — Abrir el proyecto en Cursor

1. Descomprime el archivo `.zip` que te compartí.
2. Ábrelo en Cursor (`File → Open Folder`).
3. Abre una terminal dentro de Cursor y corre:
   ```bash
   npm install
   ```

### Paso 2 — Crear el proyecto de Firebase

1. Ve a https://console.firebase.google.com → **Crear proyecto** (ej. `recibe-seguro`).
2. Dentro del proyecto, activa estos 2 productos (menú lateral) — **NO actives
   Storage**, no lo necesitamos y te pediría el plan de pago Blaze:
   - **Authentication** → pestaña "Sign-in method" → habilita **Correo/Contraseña**.
   - **Firestore Database** → **Crear base de datos** → modo producción → elige región
     más cercana a Colombia (ej. `us-east1` o `southamerica-east1`).
3. Ve a **⚙️ Configuración del proyecto → General → Tus apps → </> (Web)**.
   Registra una app web (nombre: "Inspecciones Web"). Firebase te dará un
   bloque `firebaseConfig` con varias claves.
4. Copia el archivo `.env.example` como `.env` y pega ahí esos valores:
   ```bash
   cp .env.example .env
   ```
   ```
   VITE_FIREBASE_API_KEY=...
   VITE_FIREBASE_AUTH_DOMAIN=...
   VITE_FIREBASE_PROJECT_ID=...
   VITE_FIREBASE_STORAGE_BUCKET=...
   VITE_FIREBASE_MESSAGING_SENDER_ID=...
   VITE_FIREBASE_APP_ID=...
   ```

### Paso 3 — Crear los usuarios (tu esposa + inspectores de apoyo)

1. En Firebase Console → **Authentication → Users → Add user**. Crea un
   usuario por cada persona (correo + contraseña), empezando por tu esposa.
2. La primera vez que cada usuario inicia sesión en la app, se crea
   automáticamente su perfil en Firestore con rol `inspector`.
3. Para hacer a tu esposa **admin**: ve a **Firestore Database → colección
   `usuarios` → documento con su UID** → cambia el campo `rol` a `"admin"`.
   (El UID lo ves en Authentication, junto a su correo).

### Paso 4 — Publicar las reglas de seguridad

Instala la CLI de Firebase (una sola vez) y publica `firestore.rules` y
`storage.rules`, que ya vienen incluidas en el proyecto:

```bash
npm install -g firebase-tools
firebase login
firebase use --add        # selecciona tu proyecto recibe-seguro
firebase deploy --only firestore:rules
```

### Paso 5 — Probar localmente

```bash
npm run dev
```
Abre `http://localhost:5173`, inicia sesión con el usuario que creaste, y
prueba crear una inspección completa (puedes simular "sin señal" desactivando
el wifi del computador o usando las herramientas de red del navegador).

### Paso 6 — Desplegar en Vercel

1. Sube el proyecto a un repositorio de GitHub (Cursor tiene integración con
   Git en el panel lateral, o desde terminal: `git init && git add . && git commit -m "inicial"`
   y luego crea el repo en GitHub y haz push).
2. Entra a https://vercel.com → **Add New → Project** → importa el repositorio.
3. En **Environment Variables**, agrega las mismas 6 variables `VITE_FIREBASE_...`
   de tu archivo `.env`.
4. Deploy. Vercel te da una URL tipo `https://recibe-seguro.vercel.app`.

### Paso 7 — Instalar la app en el celular/tablet de tu esposa

1. Abre la URL de Vercel en Chrome (Android) o Safari (iPhone/iPad).
2. Android: menú (⋮) → **"Instalar app"** / **"Agregar a pantalla de inicio"**.
   iOS: botón compartir → **"Agregar a pantalla de inicio"**.
3. Queda como un ícono normal, funciona sin señal, y se actualiza sola
   cuando publiques cambios nuevos.

## 4. Cómo funciona el modo offline (explicación rápida)

- **Datos del formulario** (todo lo escrito, seleccionado, observaciones):
  se guardan mediante Firestore con caché local persistente
  (`persistentLocalCache` en `src/firebase.ts`). Esto significa que Firestore
  usa IndexedDB del navegador automáticamente: si no hay señal, el dato queda
  guardado en el celular y se sincroniza solo cuando vuelve el internet — no
  hay que hacer nada especial en cada pantalla.
- **Fotos**: se comprimen en el celular (`utils/comprimirImagen.ts`, quedan
  entre ~40-120 KB) y se guardan como documento en Firestore, en una
  subcolección `inspecciones/{id}/fotos/{fotoId}` (`utils/fotosRepo.ts`).
  Como es Firestore (no Storage), heredan automáticamente el mismo
  comportamiento offline: se guardan localmente y sincronizan solas al
  recuperar señal — sin necesidad de plan de pago.

## 5. Qué falta / próximos pasos sugeridos

Este es un MVP funcional y ya compila sin errores (`npm run build` verificado),
pero antes de usarlo en producción con clientes reales te recomiendo:

1. **Reemplazar los íconos placeholder** (`public/icon-192.png`, `icon-512.png`)
   por el logo real de la empresa (puedo ayudarte a generarlos).
2. **Pantalla de administración de usuarios** (hoy el cambio de rol se hace
   manualmente desde Firebase Console — funcional pero manual).
3. **Historial/filtros** en el dashboard (por constructora, proyecto, fecha).
4. **Reglas de Firestore más finas** si luego quieres que cada inspector solo
   vea sus propias inspecciones (hoy cualquier usuario autenticado del equipo
   ve todas, lo cual probablemente sea lo que quieres para un equipo pequeño).

## 6. Límite de las fotos sin Firebase Storage (leer si vas a tomar muchas fotos)

Guardar las fotos comprimidas dentro de Firestore (en vez de Storage) es lo
que nos permite quedarnos en el **plan gratis, sin tarjeta**. La única
limitación real es que Firestore no admite documentos de más de 1 MB — como
cada foto va en su propio documento, ese límite aplica **por foto individual**,
no por inspección completa, así que en la práctica no deberías notarlo (una
foto comprimida a buena calidad pesa 40-120 KB).

Donde sí conviene estar atento es en el **volumen total del plan Spark**:
1 GB de almacenamiento total y 20.000 escrituras/día gratis — para una
inspectora tomando decenas de fotos al día, esto alcanza cómodamente por
meses. Si el negocio crece mucho (varios inspectores, cientos de inspecciones
mensuales con muchas fotos cada una), ahí sí valdría la pena evaluar migrar a
Firebase Storage (plan Blaze) para mejor rendimiento — pero no es necesario
para arrancar.

Si quieres, en la próxima sesión seguimos construyendo cualquiera de estos
puntos, o ajustamos el checklist si notas que algún ítem de tu formato físico
quedó mal transcrito (son ~490 ítems extraídos automáticamente del Excel, vale
la pena que tu esposa los revise una vez en la app).
