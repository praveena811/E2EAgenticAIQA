const { expect } = require('@playwright/test');

const BASE_URL = 'https://www.saucedemo.com';
const CREDENTIALS = { username: 'standard_user', password: 'secret_sauce' };

async function login(page) {
  await page.getByTestId('username').fill(CREDENTIALS.username);
  await page.getByTestId('password').fill(CREDENTIALS.password);
  await page.getByTestId('login-button').click();
  await expect(page).toHaveURL(/inventory\.html$/);
}

function registerHooks(test, { authenticated = true } = {}) {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL);
    if (authenticated) {
      await login(page);
    }
  });

  test.afterEach(async ({ page }) => {
    await page.evaluate(() => {
      window.localStorage.clear();
      window.sessionStorage.clear();
    });
  });
}

async function addProducts(page, ...productSlugs) {
  for (const slug of productSlugs) {
    await page.getByTestId(`add-to-cart-${slug}`).click();
  }
}

async function openCart(page) {
  await page.getByTestId('shopping-cart-link').click();
  await expect(page).toHaveURL(/cart\.html$/);
  await expect(page.getByText('Your Cart', { exact: true })).toBeVisible();
}

async function beginCheckout(page) {
  await page.getByTestId('checkout').click();
  await expect(page).toHaveURL(/checkout-step-one\.html$/);
  await expect(page.getByText('Checkout: Your Information', { exact: true })).toBeVisible();
}

async function fillCheckout(page, { firstName, lastName, postalCode }) {
  await page.getByTestId('firstName').fill(firstName);
  await page.getByTestId('lastName').fill(lastName);
  await page.getByTestId('postalCode').fill(postalCode);
}

function cartRows(page) {
  return page.getByTestId('cart-list').locator('[data-test="inventory-item"]');
}

async function expectCartItem(page, name, price) {
  const row = cartRows(page).filter({ hasText: name });
  await expect(row).toHaveCount(1);
  await expect(row.getByTestId('item-quantity')).toHaveText('1');
  await expect(row.getByTestId('inventory-item-name')).toHaveText(name);
  await expect(row.getByTestId('inventory-item-desc')).not.toBeEmpty();
  await expect(row.getByTestId('inventory-item-price')).toHaveText(price);
}

module.exports = {
  BASE_URL,
  CREDENTIALS,
  addProducts,
  beginCheckout,
  cartRows,
  expectCartItem,
  fillCheckout,
  login,
  openCart,
  registerHooks,
};
