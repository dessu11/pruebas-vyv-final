# Proyecto final de calidad de software – ESEIT

## Equipo y aportes
| Integrante | Aportes |
|---|---|
| (nombre 1) | (plan, casos manuales, ...) |
| (nombre 2) | (Playwright, ...) |
| (nombre 3) | (Postman, k6, informe, ...) |

- **Página elegida:** SauceDemo

## Requisitos
- Node.js 20 o superior
- Postman de escritorio
- k6 (https://k6.io/docs/get-started/installation/)
- Playwright (se instala desde `04_Playwright`)

## Cómo reproducir
### API local (dejar abierta en una terminal)
```bash
cd 05_Postman
node api.cjs
```
Comprobar: http://127.0.0.1:3035/productos debe mostrar "Cuaderno". Al reiniciar la API se restablecen los datos.

### Postman (05A)
Importar `05_Postman/API_Productos.postman_collection.json` y `entorno_local.postman_environment.json`, seleccionar el entorno y ejecutar la colección en orden (Runner). Reiniciar la API antes de cada ejecución completa.

### k6 (05B) – en otra terminal
```bash
cd 06_k6
k6 run --summary-export=resultados/humo.json 01_humo.js  | tee resultados/humo.txt
k6 run --summary-export=resultados/carga.json 02_carga.js | tee resultados/carga.txt
```

### Playwright (fase 04)
```bash
cd 04_Playwright
npm ci
npx playwright install
npx playwright test
npx playwright show-report
```

## Estructura
`01_Plan` · `02_Casos` · `03_Hallazgos` · `04_Playwright` · `05_Postman` · `06_k6` · `07_Evidencias` · `08_Informe`

## Datos
Solo se usaron datos ficticios; no hay contraseñas, tokens ni datos personales de terceros.
