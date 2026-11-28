# Cámara de Diputados Escolar — versión gratuita para GitHub Pages

## Qué es esta versión
Sitio estático HTML/CSS/JavaScript pensado para publicarse en **GitHub Pages (repositorio público)**. Usa Supabase Free como base de datos compartida opcional. No necesita Python, Java, servidor propio ni Apps Script.

## Antes de empezar: honestidad sobre el costo
- GitHub Pages puede publicar sitios estáticos desde repositorios públicos con GitHub Free.
- Supabase Free anuncia $0/mes y límites gratuitos, pero pausa proyectos con poca actividad durante 7 días. No es garantía de disponibilidad continua.
- Supabase Free no incluye respaldos automáticos. Exporta los datos con frecuencia.
- Si se exceden límites o necesitas disponibilidad garantizada, podría haber costo. No actives upgrades ni facturación sin revisarlo.

## Publicación
1. Crea un repositorio **público** en GitHub, por ejemplo `camara-diputados-escolar`.
2. Descomprime este ZIP y sube `index.html`, `assets/`, `sql/` y `README.md` a la raíz del repositorio.
3. En GitHub: Settings → Pages → Deploy from a branch → `main` → `/ (root)` → Save.
4. GitHub publicará una dirección `https://TU-USUARIO.github.io/camara-diputados-escolar/`.

GitHub Pages solo sirve HTML/CSS/JS; no ejecuta Python, Java ni bases de datos.

## Base de datos compartida (Supabase Free)
1. Crea un proyecto en Supabase con el plan Free.
2. En SQL Editor, ejecuta todo el archivo `sql/schema.sql`.
3. Copia Project URL y la clave pública `anon`/`publishable` desde Project Settings → API.
4. Abre `assets/app.js` y reemplaza:
   - `PEGA_AQUI_TU_PROJECT_URL`
   - `PEGA_AQUI_TU_PUBLISHABLE_OR_ANON_KEY`
5. Guarda y vuelve a subir `assets/app.js` a GitHub.

**Nunca** coloques la clave `service_role` o una clave secreta en JavaScript público.

## Alta inicial
Esta entrega es un prototipo público con lectura de partidos/directorio e iniciativas y RPC para validar PIN y registrar un voto. Por seguridad, el alta de partidos/diputados/iniciativas y el cambio de estado se hacen desde SQL Editor como propietario en esta primera entrega. Ejemplos comentados al final de `sql/schema.sql`.
- Para registrar un diputado, crea primero el partido y usa un PIN individual.
- El PIN se almacena como hash bcrypt mediante `crypt()`; no se guarda en texto plano.
- No reutilices PIN sencillos en una implementación real.
- Los resultados solo se devuelven cuando el estado sea `Resultados publicados`.

## Alcance y límites que debes conocer
Esta es una **base inicial para uso educativo**, no un sistema electoral certificado ni una aplicación lista para datos sensibles. El inicio de sesión es una comprobación por número+PIN en RPC; para uso real conviene añadir autenticación robusta, rate limiting, registro de auditoría y controles de administración con roles. El panel visual de administración es una maqueta: no habilita operaciones administrativas públicas todavía.
La impresión de credenciales, boletas y actas, gestión completa de Mesa Directiva, quórum, historial detallado, exportación CSV/PDF y control administrativo protegido son siguientes módulos, no están terminados en esta versión.

## Privacidad
Usa datos escolares mínimos y autorización de la escuela/familias según corresponda. No publiques PIN ni información personal innecesaria. No uses esta plantilla para elecciones oficiales o decisiones de alto impacto.
