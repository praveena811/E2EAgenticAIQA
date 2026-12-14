const { test, expect } = require('@playwright/test');
const {
  addProducts,
  beginCheckout,
  fillCheckout,
  openCart,
  registerHooks,
} = require('./helpers');

registerHooks(test);

async function startCheckout(page) {
  await addProducts(page, 'sauce-labs-onesie');
  await openCart(page);
  await beginCheckout(page);
}

test('2.1 AC2 - First Name required validation', async ({ page }) => {
  await startCheckout(page);
  await page.getByTestId('lastName').fill('Test');
  await page.getByTestId('postalCode').fill('12345');
  await page.getByTestId('continue').click();

  await expect(page.getByTestId('error')).toHaveText('Error: First Name is required');
  await expect(page).toHaveURL(/checkout-step-one\.html$/);
  await expect(page.getByTestId('lastName')).toHaveValue('Test');
  await expect(page.getByTestId('postalCode')).toHaveValue('12345');

  await page.getByTestId('error-button').click();
  await page.getByTestId('firstName').fill('Ada');
  await page.getByTestId('continue').click();
  await expect(page).toHaveURL(/checkout-step-two\.html$/);
});

test('2.2 AC2 - Last Name required validation', async ({ page }) => {
  await startCheckout(page);
  await page.getByTestId('firstName').fill('Ada');
  await page.getByTestId('postalCode').fill('560001');
  await page.getByTestId('continue').click();

  await expect(page.getByTestId('error')).toHaveText('Error: Last Name is required');
  await expect(page).toHaveURL(/checkout-step-one\.html$/);
  await expect(page.getByTestId('firstName')).toHaveValue('Ada');
  await expect(page.getByTestId('postalCode')).toHaveValue('560001');
});

test('2.3 AC2 - Zip/Postal Code required validation', async ({ page }) => {
  await startCheckout(page);
  await page.getByTestId('firstName').fill('Ada');
  await page.getByTestId('lastName').fill('Lovelace');
  await page.getByTestId('continue').click();

  await expect(page.getByTestId('error')).toHaveText('Error: Postal Code is required');
  await expect(page).toHaveURL(/checkout-step-one\.html$/);
  await expect(page.getByTestId('firstName')).toHaveValue('Ada');
  await expect(page.getByTestId('lastName')).toHaveValue('Lovelace');
  await expect(page.getByTestId('postalCode')).toHaveValue('');
});

test('2.4 AC5 - Special characters and incomplete information are accepted by the app (business-rule deviation)', async ({ page }) => {
  await startCheckout(page);
  await fillCheckout(page, { firstName: '@#$%', lastName: 'L2', postalCode: '12' });
  await page.getByTestId('continue').click();

  // Exploratory testing found required-field-only validation: these non-empty values proceed.
  await expect(page).toHaveURL(/checkout-step-two\.html$/);
  await expect(page.getByText('Checkout: Overview', { exact: true })).toBeVisible();
  await expect(page.getByTestId('error')).toHaveCount(0);
});

test('2.5 AC5 - Whitespace-only mandatory fields are accepted by the app (business-rule deviation)', async ({ page }) => {
  await startCheckout(page);
  await fillCheckout(page, { firstName: '   ', lastName: '   ', postalCode: '   ' });
  await expect(page.getByTestId('firstName')).toHaveValue('   ');
  await expect(page.getByTestId('lastName')).toHaveValue('   ');
  await expect(page.getByTestId('postalCode')).toHaveValue('   ');
  await page.getByTestId('continue').click();

  // This records the observed behavior rather than encoding the desired AC5 validation.
  await expect(page).toHaveURL(/checkout-step-two\.html$/);
  await expect(page.getByText('Checkout: Overview', { exact: true })).toBeVisible();
});

test('2.6 AC5 - Numeric and one-character field edge data', async ({ page }) => {
  await startCheckout(page);
  await fillCheckout(page, { firstName: '1', lastName: 'A', postalCode: '1' });
  await page.getByTestId('continue').click();

  // The app validates that fields are populated, not their format.
  await expect(page).toHaveURL(/checkout-step-two\.html$/);
  await expect(page.getByText('Checkout: Overview', { exact: true })).toBeVisible();
});
