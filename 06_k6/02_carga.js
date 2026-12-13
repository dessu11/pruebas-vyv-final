import http from 'k6/http';
import { check, sleep } from 'k6';

// Escenario carga: 10 usuario(s) virtual(es) constantes durante 60s contra GET /productos (solo API local).
// Umbrales definidos ANTES de medir (justificación):
//  - http_req_failed < 1 %: un listado en memoria no debería fallar; 1 % tolera un fallo aislado.
//  - http_req_duration p(95) < 200 ms: API local sin red; 200 ms deja margen holgado para el equipo de pruebas.
//  - checks > 99 %: casi todas las verificaciones de estado y contenido deben pasar.
export const options = {
  scenarios: {
    carga: { executor: 'constant-vus', vus: 10, duration: '60s' },
  },
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<200'],
    checks: ['rate>0.99'],
  },
};

const BASE_URL = __ENV.BASE_URL || 'http://127.0.0.1:3035';

export default function () {
  const res = http.get(`${BASE_URL}/productos`);
  check(res, {
    'estado 200': (r) => r.status === 200,
    'es un arreglo no vacío': (r) => { const b = r.json(); return Array.isArray(b) && b.length > 0; },
    'incluye Cuaderno': (r) => r.json().some((p) => p.nombre === 'Cuaderno'),
  });
  sleep(1); // pausa de 1 s por iteración para simular un usuario real
}
