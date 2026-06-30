# App de Contabilidad

Plataforma para que una contadora gestione la contabilidad de varias empresas:
facturas de venta (ingresos), facturas de compra y boletas de gastos (con foto/PDF),
y trabajadores con sus datos y registros de asistencia.

## Roles

- **Contadora**: ve todas las empresas, crea empresas nuevas y genera links de invitación para sus administradores.
- **Administrador de empresa**: ve y gestiona solo su propia empresa (documentos y trabajadores).
- **Trabajador**: solo puede ver su propio perfil y sus propios registros de asistencia (sin editar).

## 1. Crear el proyecto en Supabase

1. Ve a https://supabase.com → "New project".
2. Anota la contraseña de base de datos que elijas.
3. Una vez creado, ve a **Settings → API** y copia:
   - `Project URL`
   - `anon public key`

## 2. Ejecutar el esquema SQL

1. Ve a **SQL Editor** en tu proyecto Supabase.
2. Pega el contenido completo de `schema.sql` (entregado por separado) y ejecútalo.
   Esto crea todas las tablas, las políticas de seguridad (RLS) y el bucket de Storage para los documentos.

## 3. Desactivar confirmación por correo (recomendado para esta primera prueba)

Para que el flujo de invitación funcione sin que cada persona tenga que confirmar su correo:

1. Ve a **Authentication → Providers → Email**.
2. Desactiva "Confirm email".

(Más adelante, para producción, se puede reactivar y ajustar el flujo.)

## 4. Crear la cuenta de la contadora

Como la contadora es quien administra todo, su cuenta se crea una sola vez, manualmente:

1. Ve a **Authentication → Users → Add user** (en el dashboard de Supabase) y crea el usuario con su correo y una contraseña.
2. Copia el UUID del usuario recién creado.
3. Ve a **SQL Editor** y ejecuta (reemplazando los valores):

```sql
insert into perfiles (id, email, rol)
values ('UUID-DEL-USUARIO', 'correo-de-la-contadora@ejemplo.com', 'contadora');
```

Con eso, al iniciar sesión con ese correo, la app la reconocerá como contadora.

## 5. Configurar las variables de entorno

Copia `.env.example` a `.env` y completa con los datos del paso 1:

```
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=tu-anon-key
```

## 6. Probar localmente (opcional)

```
npm install
npm run dev
```

## 7. Desplegar en Netlify

1. Sube este proyecto a un repositorio de GitHub.
2. En Netlify: "Add new site" → "Import an existing project" → conecta el repo.
3. En **Site settings → Environment variables**, agrega `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` con los mismos valores del `.env`.
4. Deploy. Netlify detectará automáticamente el comando de build gracias a `netlify.toml`.

## Flujo de uso

1. La contadora inicia sesión y crea una empresa → se genera automáticamente un link de invitación para el administrador de esa empresa.
2. Ese link se envía (por WhatsApp, correo, etc.) al administrador, quien lo abre y crea su cuenta con correo y contraseña.
3. El administrador ya logueado puede subir ingresos, gastos, boletas, y agregar trabajadores.
4. Al agregar un trabajador, puede generar un link de invitación para que ese trabajador cree su propia cuenta de solo lectura.

## Notas técnicas

- Los archivos (fotos/PDF) se guardan en un bucket privado de Supabase Storage, organizados por empresa. Se accede a ellos mediante URLs firmadas temporales, nunca públicas.
- Las políticas de seguridad (RLS) están activas en todas las tablas: cada usuario solo puede ver/modificar lo que le corresponde según su rol.
- El sistema de invitaciones es una solución simple (MVP): un token aleatorio actúa como llave de acceso de un solo uso. Para una versión más robusta a futuro (con expiración de links, envío de correo automático, etc.) se puede migrar a Supabase Edge Functions.
