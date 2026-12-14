const { test, expect } = require('@playwright/test');
const {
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
} = require('./helpers');

registerHooks(test, { authenticated: false });

test('3.1 BR2 - Checkout requires authenticated access', async ({ page, browser }) => {
  const protectedContext = await browser.newContext();
  const protectedPage = await protectedContext.newPage();

  for (const path of ['/cart.html', '/checkout-step-one.html']) {
    await protectedPage.goto(`${BASE_URL}${path}`);
    await expect(protectedPage).toHaveURL(BASE_URL + '/');
    await expect(protectedPage.getByTestId('login-button')).toBeVisible();
    await expect(protectedPage.getByText(/Checkout: Your Information|Your Cart/)).toHaveCount(0);
  }

  await login(protectedPage);
  await expect(protectedPage).toHaveURL(/inventory\.html$/);
  await protectedContext.close();
});

test('3.2 BR3 - Empty cart checkout proceeds in the app (business-rule deviation)', async ({ page }) => {
  await login(page);
  await openCart(page);
  await expect(cartRows(page)).toHaveCount(0);
  await expect(page.getByTestId('shopping-cart-badge')).toHaveCount(0);

  // Exploratory testing found that Checkout is available even with no cart items.
  await expect(page.getByTestId('checkout')).toBeVisible();
  await page.getByTestId('checkout').click();
  await expect(page).toHaveURL(/checkout-step-one\.html$/);
  await fillCheckout(page, { firstName: 'Ada', lastName: 'Lovelace', postalCode: '560001' });
  await page.getByTestId('continue').click();
  await expect(page).toHaveURL(/checkout-step-two\.html$/);
  await expect(cartRows(page)).toHaveCount(0);
});

test('3.3 BR5 - Cancel from checkout information returns to cart', async ({ page }) => {
  await login(page);
  await addProducts(page, 'sauce-labs-backpack');
  await openCart(page);
  await beginCheckout(page);
  await fillCheckout(page, { firstName: 'Ada', lastName: 'Lovelace', postalCode: '560001' });

  await page.getByTestId('cancel').click();
  await expect(page).toHaveURL(/cart\.html$/);
  await expect(cartRows(page)).toHaveCount(1);
  await expect(page.getByTestId('shopping-cart-badge')).toHaveText('1');
  await expect(page.getByTestId('continue-shopping')).toBeVisible();
});

test('3.4 BR5 - Cancel from checkout overview returns to inventory, not cart (business-rule deviation)', async ({ page }) => {
  await login(page);
  await addProducts(page, 'sauce-labs-backpack');
  await openCart(page);
  await beginCheckout(page);
  await fillCheckout(page, { firstName: 'Ada', lastName: 'Lovelace', postalCode: '560001' });
  await page.getByTestId('continue').click();
  await expect(page).toHaveURL(/checkout-step-two\.html$/);
  await expect(page.getByTestId('subtotal-label')).toHaveText('Item total: $29.99');

  // Exploratory testing confirmed Cancel navigates to inventory rather than the expected cart page.
  await page.getByTestId('cancel').click();
  await expect(page).toHaveURL(/inventory\.html$/);
  await expect(page.getByTestId('shopping-cart-badge')).toHaveText('1');
  await expect(page.getByTestId('remove-sauce-labs-backpack')).toBeVisible();
  await expect(page.getByText('Checkout: Complete!', { exact: true })).toHaveCount(0);
});

test('3.5 BR4 - Remove cart item and verify empty-cart checkout edge', async ({ page }) => {
  await login(page);
  await addProducts(page, 'sauce-labs-backpack');
  await openCart(page);
  await expectCartItem(page, 'Sauce Labs Backpack', '$29.99');

  await page.getByTestId('remove-sauce-labs-backpack').click();
  await expect(cartRows(page)).toHaveCount(0);
  await expect(page.getByTestId('shopping-cart-badge')).toHaveCount(0);
  await expect(page.getByTestId('continue-shopping')).toBeVisible();

  // Removing the final item does not block Checkout in the current app.
  await expect(page.getByTestId('checkout')).toBeVisible();
  await page.getByTestId('checkout').click();
  await expect(page).toHaveURL(/checkout-step-one\.html$/);
});

test('3.6 BR4 - Confirmation clearing edge using browser Back navigation', async ({ page }) => {
  await login(page);
  await addProducts(page, 'sauce-labs-backpack');
  await openCart(page);
  await beginCheckout(page);
  await fillCheckout(page, { firstName: 'Ada', lastName: 'Lovelace', postalCode: '560001' });
  await page.getByTestId('continue').click();
  await page.getByTestId('finish').click();
  await expect(page).toHaveURL(/checkout-complete\.html$/);
  await expect(page.getByText('Checkout: Complete!', { exact: true })).toBeVisible();
  await expect(page.getByTestId('shopping-cart-badge')).toHaveCount(0);

  await page.goBack();
  await expect(page).toHaveURL(/checkout-step-two\.html$/);
  await expect(page.getByTestId('shopping-cart-badge')).toHaveCount(0);
  await expect(page.getByTestId('finish')).toBeVisible();

  await page.goForward();
  await expect(page).toHaveURL(/checkout-complete\.html$/);
  await page.getByTestId('back-to-products').click();
  await expect(page).toHaveURL(/inventory\.html$/);
  await page.getByTestId('shopping-cart-link').click();
  await expect(cartRows(page)).toHaveCount(0);
  await expect(page.getByTestId('shopping-cart-badge')).toHaveCount(0);
});
