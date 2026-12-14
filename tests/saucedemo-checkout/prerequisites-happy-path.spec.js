const { test, expect } = require('@playwright/test');
const {
  addProducts,
  beginCheckout,
  cartRows,
  expectCartItem,
  fillCheckout,
  openCart,
  registerHooks,
} = require('./helpers');

registerHooks(test);

test('1.1 AC1/BR2 - Cart review for a single item', async ({ page }) => {
  await addProducts(page, 'sauce-labs-backpack');
  await expect(page.getByTestId('shopping-cart-badge')).toHaveText('1');
  await openCart(page);

  await expect(cartRows(page)).toHaveCount(1);
  await expectCartItem(page, 'Sauce Labs Backpack', '$29.99');
  await expect(page.getByTestId('continue-shopping')).toBeVisible();
  await expect(page.getByTestId('continue-shopping')).toBeEnabled();
  await expect(page.getByTestId('checkout')).toBeVisible();
  await expect(page.getByTestId('checkout')).toBeEnabled();
});

test('1.2 AC1/BR1 - Multi-item cart review and product details', async ({ page }) => {
  await addProducts(page, 'sauce-labs-backpack', 'sauce-labs-bike-light');
  await expect(page.getByTestId('shopping-cart-badge')).toHaveText('2');
  await openCart(page);

  await expect(cartRows(page)).toHaveCount(2);
  await expectCartItem(page, 'Sauce Labs Backpack', '$29.99');
  await expectCartItem(page, 'Sauce Labs Bike Light', '$9.99');
  await expect(page.getByTestId('continue-shopping')).toBeVisible();
  await expect(page.getByTestId('checkout')).toBeVisible();
  await expect(page.getByTestId('shopping-cart-badge')).toHaveText('2');
});

test('1.3 AC2/AC3/AC4/BR1/BR4 - Complete one-item checkout end to end', async ({ page }) => {
  await addProducts(page, 'sauce-labs-backpack');
  await openCart(page);
  await beginCheckout(page);

  await page.getByTestId('continue').click();
  await expect(page.getByTestId('error')).toHaveText('Error: First Name is required');
  await expect(page).toHaveURL(/checkout-step-one\.html$/);

  await fillCheckout(page, { firstName: 'Ada', lastName: 'Lovelace', postalCode: '560001' });
  await page.getByTestId('continue').click();
  await expect(page).toHaveURL(/checkout-step-two\.html$/);
  await expect(page.getByText('Checkout: Overview', { exact: true })).toBeVisible();
  await expectCartItem(page, 'Sauce Labs Backpack', '$29.99');
  await expect(page.getByTestId('payment-info-value')).toHaveText('SauceCard #31337');
  await expect(page.getByTestId('shipping-info-value')).toHaveText('Free Pony Express Delivery!');
  await expect(page.getByTestId('subtotal-label')).toHaveText('Item total: $29.99');
  await expect(page.getByTestId('tax-label')).toHaveText('Tax: $2.40');
  await expect(page.getByTestId('total-label')).toHaveText('Total: $32.39');
  await expect(page.getByTestId('cancel')).toBeVisible();
  await expect(page.getByTestId('finish')).toBeVisible();

  await page.getByTestId('finish').click();
  await expect(page).toHaveURL(/checkout-complete\.html$/);
  await expect(page.getByText('Checkout: Complete!', { exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Thank you for your order!' })).toBeVisible();
  await expect(page.getByText(/Your order has been dispatched/)).toBeVisible();
  await expect(page.getByTestId('back-to-products')).toBeVisible();
  await expect(page.getByTestId('shopping-cart-badge')).toHaveCount(0);

  await page.getByTestId('back-to-products').click();
  await expect(page).toHaveURL(/inventory\.html$/);
  await page.getByTestId('shopping-cart-link').click();
  await expect(cartRows(page)).toHaveCount(0);
});

test('1.4 AC1 - Continue Shopping navigation', async ({ page }) => {
  await addProducts(page, 'sauce-labs-backpack');
  await openCart(page);
  await expectCartItem(page, 'Sauce Labs Backpack', '$29.99');

  await page.getByTestId('continue-shopping').click();
  await expect(page).toHaveURL(/inventory\.html$/);
  await expect(page.getByTestId('shopping-cart-badge')).toHaveText('1');
  await expect(page.getByTestId('remove-sauce-labs-backpack')).toBeVisible();
});

test('1.5 AC3 - Multi-item totals and overview verification', async ({ page }) => {
  await addProducts(page, 'sauce-labs-backpack', 'sauce-labs-bike-light');
  await openCart(page);
  await beginCheckout(page);
  await expect(page.getByTestId('firstName')).toHaveValue('');
  await expect(page.getByTestId('lastName')).toHaveValue('');
  await expect(page.getByTestId('postalCode')).toHaveValue('');

  await fillCheckout(page, { firstName: 'Ada', lastName: 'Lovelace', postalCode: '560001' });
  await page.getByTestId('continue').click();
  await expect(page).toHaveURL(/checkout-step-two\.html$/);
  await expect(cartRows(page)).toHaveCount(2);
  await expectCartItem(page, 'Sauce Labs Backpack', '$29.99');
  await expectCartItem(page, 'Sauce Labs Bike Light', '$9.99');
  await expect(page.getByTestId('subtotal-label')).toHaveText('Item total: $39.98');
  await expect(page.getByTestId('tax-label')).toHaveText('Tax: $3.20');
  await expect(page.getByTestId('total-label')).toHaveText('Total: $43.18');
  await expect(page.getByTestId('payment-info-value')).toHaveText('SauceCard #31337');
  await expect(page.getByTestId('shipping-info-value')).toHaveText('Free Pony Express Delivery!');
  await expect(page.getByTestId('cancel')).toBeVisible();
  await expect(page.getByTestId('finish')).toBeVisible();
  await expect(page.getByTestId('total-label')).toHaveText('Total: $43.18');
});
