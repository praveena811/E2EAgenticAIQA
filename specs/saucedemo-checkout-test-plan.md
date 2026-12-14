# SauceDemo E-commerce Checkout Test Plan

## Application Overview

Fresh-state test plan for https://www.saucedemo.com using standard_user / secret_sauce. Assumes a clean browser profile with an empty cart unless each test setup states otherwise. Coverage includes AC1-AC5 and all five business rules, with happy paths, field-level and empty-cart negatives, cancellation, authentication, totals, and navigation. The plan is manual Playwright-oriented test planning; no automation code or test execution is included.

## Test Scenarios

### 1. Prerequisites and happy-path checkout

**Seed:** `tests/seed.spec.ts`

#### 1.1. AC1/BR2 - Cart review for a single item

**File:** `specs/saucedemo-checkout-test-plan.md`

**Steps:**
  1. Test data: username=standard_user; password=secret_sauce. Open https://www.saucedemo.com; log in; add Sauce Labs Backpack ($29.99) to the cart; open the cart.
    - expect: Login succeeds and the inventory page opens.
    - expect: The cart badge shows 1.
    - expect: The cart page shows your cart heading, item quantity 1, Sauce Labs Backpack name and description, $29.99 price, and Remove, Continue Shopping, and Checkout controls.
  2. Continue Shopping is not a separate test action here; inspect the item and checkout controls shown on the cart page.
    - expect: The item details and quantity are consistent with the selected product.
    - expect: Continue Shopping and Checkout are visible and enabled.

#### 1.2. AC1/BR1 - Multi-item cart review and product details

**File:** `specs/saucedemo-checkout-test-plan.md`

**Steps:**
  1. Test data: standard_user / secret_sauce; add Sauce Labs Backpack ($29.99) and Sauce Labs Bike Light ($9.99). Open the cart.
    - expect: Cart badge shows 2.
    - expect: Cart rows show both products, quantity 1 for each, matching descriptions and prices.
  2. Verify Continue Shopping and Checkout controls.
    - expect: Both controls are present.
    - expect: Cart remains unchanged during inspection.

#### 1.3. AC2/AC3/AC4/BR1/BR4 - Complete one-item checkout end to end

**File:** `specs/saucedemo-checkout-test-plan.md`

**Steps:**
  1. Test data: standard_user / secret_sauce. Starting fresh, log in and add Sauce Labs Backpack ($29.99), then open the cart and click Checkout.
    - expect: Checkout: Your Information opens at /checkout-step-one.html.
    - expect: First Name, Last Name, and Zip/Postal Code fields and Cancel and Continue buttons are displayed.
  2. Leave all checkout fields empty and click Continue.
    - expect: The page remains on Checkout: Your Information.
    - expect: An error is displayed: Error: First Name is required.
    - expect: No overview page is opened.
  3. Enter First Name=Ada, Last Name=Lovelace, Zip/Postal Code=560001 and click Continue.
    - expect: Checkout: Overview opens at /checkout-step-two.html.
    - expect: The backpack, quantity 1, and $29.99 price are summarized.
    - expect: Payment Information shows SauceCard #31337; Shipping Information shows Free Pony Express Delivery!
    - expect: Item total is $29.99, Tax is $2.40, and Total is $32.39; Cancel and Finish are displayed.
  4. Click Finish.
    - expect: Checkout: Complete! opens at /checkout-complete.html.
    - expect: Heading Thank you for your order! and dispatch confirmation text are shown.
    - expect: Back Home is displayed.
    - expect: The cart header shows empty/cart badge cleared.
  5. Click Back Home.
    - expect: The inventory page opens.
    - expect: Cart is empty and no prior item remains selected in the cart.

#### 1.4. AC1 - Continue Shopping navigation

**File:** `specs/saucedemo-checkout-test-plan.md`

**Steps:**
  1. Test data: standard_user / secret_sauce; add Sauce Labs Backpack and open the cart.
    - expect: Cart page opens with the backpack row.
  2. Click Continue Shopping.
    - expect: Inventory page opens.
    - expect: The selected backpack remains in the cart and Remove is available for that item.
    - expect: The cart badge retains the item count.

#### 1.5. AC3 - Multi-item totals and overview verification

**File:** `specs/saucedemo-checkout-test-plan.md`

**Steps:**
  1. Test data: standard_user / secret_sauce; add Sauce Labs Backpack ($29.99) and Sauce Labs Bike Light ($9.99); open the cart and Checkout.
    - expect: Checkout information form opens with no checkout values prefilled.
  2. Enter Ada, Lovelace, and 560001, then Continue.
    - expect: Overview lists both items and quantity 1 for each.
    - expect: Item total is $39.98.
    - expect: Tax is $3.20.
    - expect: Total is $43.18.
    - expect: Payment, shipping, Cancel, and Finish information is displayed.
  3. No Finish action is required for this totals-only test.
    - expect: Tax and total calculations are arithmetically consistent and remain unchanged while the page is inspected.

### 2. Mandatory-field validation and AC5 negative cases

**Seed:** `tests/seed.spec.ts`

#### 2.1. AC2 - First Name required validation

**File:** `specs/saucedemo-checkout-test-plan.md`

**Steps:**
  1. Test setup: log in, add Sauce Labs Onesie ($7.99), open cart, click Checkout, and leave all fields empty.
    - expect: Checkout: Your Information is displayed.
  2. Enter no First Name, enter Last Name=Test and Zip=12345, then click Continue.
    - expect: Error: First Name is required is shown.
    - expect: The page does not advance to overview.
    - expect: The entered last name and zip remain in their fields.
  3. Dismiss the error if the dismiss control is available and verify the form state.
    - expect: User can correct the missing field.
    - expect: Continue remains available but cannot successfully advance until First Name is populated.

#### 2.2. AC2 - Last Name required validation

**File:** `specs/saucedemo-checkout-test-plan.md`

**Steps:**
  1. Test setup: log in, add a single item, open cart and Checkout. Enter First Name=Ada and Zip=560001; leave Last Name empty.
    - expect: Checkout information form is displayed with first name and zip filled.
  2. Click Continue.
    - expect: Error: Last Name is required is shown.
    - expect: No overview navigation occurs.
    - expect: First Name and Zip values remain populated.

#### 2.3. AC2 - Zip/Postal Code required validation

**File:** `specs/saucedemo-checkout-test-plan.md`

**Steps:**
  1. Test setup: log in, add a single item, open cart and Checkout. Enter First Name=Ada and Last Name=Lovelace; leave Zip/Postal Code empty.
    - expect: Checkout information form is displayed with only the zip field empty.
  2. Click Continue.
    - expect: Error: Postal Code is required is shown.
    - expect: The URL remains checkout-step-one.html.
    - expect: The two name fields retain their values.

#### 2.4. AC5 - Special characters and incomplete information

**File:** `specs/saucedemo-checkout-test-plan.md`

**Steps:**
  1. Test data set A: First Name=@#$%; Last Name=L2; Zip=12.
    - expect: Checkout form accepts user entry so the browser can submit a test case.
  2. Click Continue.
    - expect: As a story-compliant result, input with special characters or an incomplete postal code must trigger field validation and not advance.
    - expect: If the app navigates because it lacks format validation, record it as a defect/limitation: the app currently checks only required fields and does not enforce names or postal-code format.

#### 2.5. AC5 - Whitespace-only mandatory fields

**File:** `specs/saucedemo-checkout-test-plan.md`

**Steps:**
  1. Test data: enter First Name='   ', Last Name='   ', Zip='   ' using actual spaces.
    - expect: The fields display the entered whitespace.
  2. Click Continue.
    - expect: The story-compliant result is a required-field error for each/first blank-equivalent value and no navigation.
    - expect: If whitespace is accepted and navigation succeeds, record that as a defect because whitespace-only values are semantically empty.

#### 2.6. AC5 - Numeric and one-character field edge data

**File:** `specs/saucedemo-checkout-test-plan.md`

**Steps:**
  1. Test data set B: First Name=1, Last Name=A, Zip=1.
    - expect: The form permits text entry for all three fields.
  2. Click Continue.
    - expect: Appropriate invalid-data validation is shown and overview is not opened under AC5 format rules.
    - expect: If accepted, record missing format validation as a defect rather than treating the behavior as an automated pass.

### 3. Business-rule navigation, authentication, and cart edge cases

**Seed:** `tests/seed.spec.ts`

#### 3.1. BR2 - Checkout requires authenticated access

**File:** `specs/saucedemo-checkout-test-plan.md`

**Steps:**
  1. Test data: none. Start with a fresh browser session and open /cart.html or /checkout-step-one.html directly.
    - expect: Protected checkout/cart content is not displayed to an unauthenticated user.
    - expect: The app redirects to https://www.saucedemo.com/ with the login form.
    - expect: No checkout form or order data is exposed.
  2. Log in with standard_user / secret_sauce after redirect.
    - expect: Login succeeds and the user is returned to the normal inventory/cart experience; checkout access is available only after authentication.

#### 3.2. BR3 - Empty cart cannot proceed to checkout

**File:** `specs/saucedemo-checkout-test-plan.md`

**Steps:**
  1. Test setup: log in to standard_user with an empty cart and open the cart.
    - expect: Cart page opens.
    - expect: Cart contains no item rows.
    - expect: No item quantity or item total is displayed.
    - expect: Cart header does not show a count.
  2. Attempt to access Checkout by direct URL /checkout-step-one.html or inspect the cart controls.
    - expect: No product/item can be checked out.
    - expect: Expected story-compliant behavior is no Checkout action or redirection back to the cart/inventory.
    - expect: If a Checkout button remains visible and proceeds, record a defect for violating BR3.

#### 3.3. BR5 - Cancel from checkout information returns to cart

**File:** `specs/saucedemo-checkout-test-plan.md`

**Steps:**
  1. Test setup: log in, add Sauce Labs Backpack, open cart, click Checkout.
    - expect: Checkout: Your Information opens.
    - expect: Cart retains 1 item.
  2. Enter partial or full test data (Ada / Lovelace / 560001) and click Cancel.
    - expect: Cart page opens.
    - expect: The Backpack row, quantity 1, description, and $29.99 price remain present.
    - expect: Cart and checkout values are not submitted or confirmed.

#### 3.4. BR5 - Cancel from checkout overview returns to cart

**File:** `specs/saucedemo-checkout-test-plan.md`

**Steps:**
  1. Test setup: complete information entry with Ada / Lovelace / 560001 and reach Checkout: Overview.
    - expect: Overview shows the item and totals.
  2. Click Cancel.
    - expect: Cart page opens.
    - expect: Item quantity and price remain unchanged.
    - expect: The order is not finished and no confirmation page is shown.

#### 3.5. BR4 - Remove cart item and verify cart clearing edge

**File:** `specs/saucedemo-checkout-test-plan.md`

**Steps:**
  1. Test data: standard_user / secret_sauce; add Sauce Labs Backpack and open the cart.
    - expect: Backpack is shown with quantity 1 and $29.99.
  2. Click Remove.
    - expect: Backpack row disappears.
    - expect: Cart badge becomes empty and no item count is shown.
    - expect: The cart can show only Continue Shopping without a valid checkout item set.
  3. Attempt to proceed.
    - expect: Checkout is not available or is blocked under BR3.
    - expect: If Checkout remains available, record a BR3 failure.

#### 3.6. BR4 - Confirmation clearing edge using browser Back navigation

**File:** `specs/saucedemo-checkout-test-plan.md`

**Steps:**
  1. Test setup: complete a valid one-item checkout and reach Checkout: Complete!.
    - expect: Confirmation page is displayed.
    - expect: Cart header shows empty.
  2. Use browser Back once, inspect the overview/cart state, and do not click Finish or another submit control again.
    - expect: No duplicate order completion is initiated.
    - expect: The cart remains empty on the header and in cart navigation.
    - expect: A stale overview page, if reached by history, must not permit an additional successful checkout from an already-cleared cart.
  3. Click Back Home and open cart.
    - expect: Inventory opens from Back Home.
    - expect: Cart is empty.
    - expect: No confirmation item remains in the cart.
