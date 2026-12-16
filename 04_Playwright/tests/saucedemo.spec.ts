import { test, expect, Page } from '@playwright/test';

// La contraseña NO se guarda en el repositorio: se pasa por variable de entorno.
//   Linux/macOS:  SAUCE_PASSWORD=<la publicada en la página de login> npx playwright test
//   PowerShell:   $env:SAUCE_PASSWORD="<...>"; npx playwright test
const PASSWORD = process.env.SAUCE_PASSWORD ?? '';

test.beforeAll(() => {
  if (!PASSWORD) throw new Error('Define la variable de entorno SAUCE_PASSWORD (ver README).');
});

// ---------- Ayudas (cada prueba las usa para preparar su propio estado) ----------
async function abrirLogin(page: Page) {
  await page.goto('/');
  await expect(page.getByTestId('login-button')).toBeVisible();
}

async function iniciarSesion(page: Page, usuario: string, clave = PASSWORD) {
  await abrirLogin(page);
  await page.getByTestId('username').fill(usuario);
  await page.getByTestId('password').fill(clave);
  await page.getByTestId('login-button').click();
}

async function iniciarSesionEstandar(page: Page) {
  await iniciarSesion(page, 'standard_user');
  await expect(page).toHaveURL(/inventory\.html/);
}

const botonesAgregar = (page: Page) => page.locator('[data-test^="add-to-cart"]');
const contador = (page: Page) => page.getByTestId('shopping-cart-badge');

// ---------- Acceso ----------
test('MAN-01 Acceso con usuario válido muestra el inventario', async ({ page }) => {
  await iniciarSesionEstandar(page);
  await expect(page.getByTestId('title')).toHaveText('Products');
  await expect(page.getByTestId('inventory-item')).toHaveCount(6);
});

test('MAN-02 Contraseña incorrecta es rechazada con mensaje', async ({ page }) => {
  await iniciarSesion(page, 'standard_user', 'clave_incorrecta');
  await expect(page.getByTestId('error')).toHaveText(
    'Epic sadface: Username and password do not match any user in this service');
  await expect(page).not.toHaveURL(/inventory\.html/);
});

test('MAN-03 Usuario bloqueado no puede ingresar', async ({ page }) => {
  await iniciarSesion(page, 'locked_out_user');
  await expect(page.getByTestId('error')).toHaveText('Epic sadface: Sorry, this user has been locked out.');
  await expect(page).not.toHaveURL(/inventory\.html/);
});

test('MAN-04 Usuario vacío muestra campo obligatorio', async ({ page }) => {
  await abrirLogin(page);
  await page.getByTestId('password').fill(PASSWORD);
  await page.getByTestId('login-button').click();
  await expect(page.getByTestId('error')).toHaveText('Epic sadface: Username is required');
  await expect(page).not.toHaveURL(/inventory\.html/);
});

// ---------- Inventario ----------
test('MAN-05 Ordenar por precio de menor a mayor', async ({ page }) => {
  await iniciarSesionEstandar(page);
  await page.getByTestId('product-sort-container').selectOption('lohi');
  const precios = (await page.getByTestId('inventory-item-price').allTextContents())
    .map((t) => Number(t.replace('$', '')));
  expect(precios).toEqual([7.99, 9.99, 15.99, 15.99, 29.99, 49.99]);
  expect(precios).toEqual([...precios].sort((a, b) => a - b));
});

// ---------- Carrito (valor límite 0, 1 y 6) ----------
test('MAN-07 Contador del carrito con 0, 1 y 6 productos', async ({ page }) => {
  await iniciarSesionEstandar(page);

  await expect(contador(page)).toHaveCount(0);                 // 0 productos: sin contador

  await botonesAgregar(page).first().click();                  // 1 producto
  await expect(contador(page)).toHaveText('1');

  while ((await botonesAgregar(page).count()) > 0) {           // hasta el máximo: 6
    await botonesAgregar(page).first().click();
  }
  await expect(contador(page)).toHaveText('6');

  await page.locator('[data-test^="remove"]').first().click(); // quitar uno -> 5
  await expect(contador(page)).toHaveText('5');

  await page.getByTestId('shopping-cart-link').click();
  await expect(page.getByTestId('inventory-item')).toHaveCount(5);
});

// ---------- Pago ----------
test('MAN-08 Compra completa con total correcto', async ({ page }) => {
  await iniciarSesionEstandar(page);
  await page.getByTestId('add-to-cart-sauce-labs-backpack').click();
  await page.getByTestId('shopping-cart-link').click();
  await page.getByTestId('checkout').click();

  await page.getByTestId('firstName').fill('Ana');
  await page.getByTestId('lastName').fill('Prueba');
  await page.getByTestId('postalCode').fill('110111');
  await page.getByTestId('continue').click();

  await expect(page.getByTestId('subtotal-label')).toHaveText('Item total: $29.99');
  await expect(page.getByTestId('tax-label')).toHaveText('Tax: $2.40');
  await expect(page.getByTestId('total-label')).toHaveText('Total: $32.39');

  await page.getByTestId('finish').click();
  await expect(page.getByTestId('complete-header')).toHaveText('Thank you for your order!');
});

test('MAN-09 Código postal vacío bloquea el pago', async ({ page }) => {
  await iniciarSesionEstandar(page);
  await page.getByTestId('add-to-cart-sauce-labs-backpack').click();
  await page.getByTestId('shopping-cart-link').click();
  await page.getByTestId('checkout').click();

  await page.getByTestId('firstName').fill('Ana');
  await page.getByTestId('lastName').fill('Prueba');
  await page.getByTestId('continue').click();

  await expect(page.getByTestId('error')).toHaveText('Error: Postal Code is required');
  await expect(page).toHaveURL(/checkout-step-one\.html/);
});

// ---------- EXTRA (no cuenta entre las 8): documenta el defecto del Issue 3 ----------
// test.fail() marca que se ESPERA que falle mientras el defecto exista.
// Si el sitio se corrige, esta prueba "pasará inesperadamente" y avisará.
test('ISS-03 (extra) No debería permitir comprar con el carrito vacío', async ({ page }) => {
  test.fail(true, 'Defecto conocido: el checkout deja avanzar con 0 productos (Issue 3)');
  await iniciarSesionEstandar(page);
  await page.getByTestId('shopping-cart-link').click();
  await page.getByTestId('checkout').click();
  await expect(page).not.toHaveURL(/checkout-step-one\.html/); // lo esperado: no avanzar
});
