# Pruebas Playwright – SauceDemo

Requisitos: Node.js 20 o superior.

```bash
cd 04_Playwright
npm ci
npx playwright install chromium
SAUCE_PASSWORD=<contraseña publicada en la página de login> npx playwright test
npx playwright show-report
```
En PowerShell: `$env:SAUCE_PASSWORD="<...>"; npx playwright test`

- Cada prueba lleva en el nombre el ID del caso manual (MAN-01 ... MAN-09) y prepara su propio estado (inicia sesión por su cuenta).
- `ISS-03` es una prueba extra que documenta el Issue 3; se espera que falle mientras el defecto exista (`test.fail`).
- El reporte HTML queda en `playwright-report/` (incluir la carpeta completa en la entrega).
