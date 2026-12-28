# Subir Kundu — Playwright JavaScript Coding Style & Reference Guide

> **Reference Repository Analyzed:** `https://github.com/subirkundu/booking-playwright-automation`  
> **Purpose:** Document Subir Kundu's actual Playwright + JavaScript + Page Object Model (POM) conventions so all future automation work matches his existing style, while providing practical, mentor-style before-and-after improvements grounded in his real source code.  
> **Scope Note:** Sections 1–10 document **existing conventions as-is** (to preserve and follow). Sections 11–12 separately present **optional and essential improvements** without altering existing code.

---

## 1. Existing Project Architecture

The `booking-playwright-automation` repository uses a flat, simple, vertical-based structure without unnecessary abstraction layers:

```text
booking-playwright-automation/
├── pageobjects/                 # Lowercase single-word folder for all POM classes
│   ├── HotelBook.js             # Hotel booking UAT workflow
│   ├── FlightBook.js            # Flight booking UAT workflow
│   └── AttractionsBook.js       # Attractions booking UAT workflow
├── tests/
│   └── bookingUAT.spec.js       # Main spec orchestrating all 3 UAT flows + AI afterEach hook
├── ai/                          # Custom Google Gemini AI layer (failure analysis & locator healing)
│   ├── failureCollector.js      # Captures error, stack, source snippet, URL, screenshot & trace info
│   ├── promptBuilder.js         # Builds structured JSON diagnosis prompt for Gemini
│   ├── failureAnalyzer.js       # Calls Gemini API, parses JSON, writes ai-reports/*.json
│   └── locatorAdvisor.js        # Detects locator failures, queries DOM, runs healClick()
├── test-cases/
│   └── UAT-Test-Cases.md        # Manual UAT documentation
├── e2e/
│   └── example.spec.js          # Default Playwright starter spec (outside testDir)
├── .github/workflows/
│   └── playwright.yml           # GitHub Actions CI workflow (push/PR on main & master)
├── playwright.config.js         # Playwright test configuration (HTML + Allure reporters)
├── package.json                 # CommonJS package ("type": "commonjs"), Playwright + Allure + Gemini
└── .gitignore                   # Ignores node_modules, reports, .env, ai-reports
```

### Configuration Characteristics (`playwright.config.js` & `package.json`)
- **Test directory:** `testDir: './tests'`
- **Timeouts:** Global `timeout: 70 * 1000` and `expect.timeout: 70 * 1000` (with a per-test override `test.setTimeout(120000)` in `Hotel Booking UAT`).
- **Browser defaults:** `headless: false`, `viewport: { width: 1920, height: 1080 }`, `screenshot: 'only-on-failure'`, `trace: 'on-first-retry'`.
- **Projects:** `chromium` (`Desktop Chrome`) active; `firefox` and `webkit` kept commented out in `playwright.config.js` for easy toggling.
- **Reporters:** Built-in `['html']` paired with `['allure-playwright']`.
- **Module system:** `"type": "commonjs"` in `package.json`. All POMs, specs, and `ai/` modules use CommonJS (`require` / `module.exports`), while `playwright.config.js` uses ESM `import`/`export default` (handled natively by Playwright's loader).

---

## 2. Locator-Writing Patterns

Subir combines Playwright's user-facing locators with pragmatic CSS/attribute fallbacks when dealing with Booking.com's complex DOM.

### 2.1 Locator Strategies Observed

| Strategy | Real Usage in Repository | Where Used |
| :--- | :--- | :--- |
| `page.getByRole()` | `page.getByRole('button', { name: 'Dismiss sign-in info.' })`<br>`page.getByRole('tab', { name: "I'm flexible" })`<br>`page.getByRole('combobox', { name: 'Origin location' })`<br>`page.getByRole('checkbox', { name: startDateLabel })`<br>`page.getByRole('group', { name: /^Result item \d+$/ })`<br>`page.getByRole('button', { name: /Next Month/i })` | `HotelBook.js`, `FlightBook.js`, `AttractionsBook.js` |
| `page.getByPlaceholder()` | `page.getByPlaceholder("Where are you going?")` | `HotelBook.js`, `AttractionsBook.js` |
| `page.getByText()` | `page.getByText('A week', { exact: true })`<br>`page.getByText('Big Ben', { exact: true })`<br>`page.getByText('Best reviewed', { exact: true })`<br>`page.getByText('Evening and night')` | `HotelBook.js`, `AttractionsBook.js`, `FlightBook.js` |
| `page.getByTestId()` | `page.getByTestId('occupancy-config')`<br>`page.getByTestId('price-and-discounted-price')`<br>`page.getByTestId('property-card-container')`<br>`page.getByTestId('availability-cta-btn')`<br>`page.getByTestId('card-title')`<br>`page.getByTestId('search-button')` | `HotelBook.js`, `AttractionsBook.js` |
| `page.locator()` (ID / CSS / Attribute) | `page.locator('#flights')`, `page.locator('#attractions')`<br>`page.locator('#searchbox-horizontal-occupancy-label')`<br>`page.locator('[id="0"]')`<br>`page.locator(\`[aria-label="${departureLabel}"]\`)`<br>`page.locator('h1:visible')`<br>`page.locator('.fb1145c89b', { hasText: 'Jan' })`<br>`page.locator('.e2GB-price-text')`, `page.locator('.zQS2-display-price')` | `HotelBook.js`, `FlightBook.js`, `AttractionsBook.js` |

### 2.2 Chaining, Filtering, and Indexing
- **Chaining container → child:**
  ```js
  this.datePick1 = page
      .getByTestId('searchbox-datepicker-flexible-dates-container')
      .getByRole('button', { name: 'Select dates' });

  this.airCondition = page
      .getByTestId('filters-group-label-content')
      .getByText('Air conditioning')
      .nth(1);
  ```
- **`.filter({ hasText: ... })` with both plain strings and anchored regexes:**
  ```js
  // Exact anchored regex for stepper counters and autocomplete results
  this.hardLoc = page.locator('div').filter({ hasText: /^Cox's BazarBangladesh$/ }).first();
  this.child1 = page.locator('div').filter({ hasText: /^0$/ }).locator('button').nth(1);
  this.rechild = page.locator('div').filter({ hasText: /^Children\d+$/ }).locator('button').nth(1);

  // Plain substring filter for checkbox labels
  this.tours = page.locator('label').filter({ hasText: 'Tours' });
  this.fCancel = page.locator('label').filter({ hasText: 'Free cancellation' });
  ```
- **Direct `hasText` option inside `page.locator()`:**
  ```js
  this.month1 = page.locator('.fb1145c89b', { hasText: 'Jan' });
  ```
- **Positional indexing (`.first()`, `.nth()`):**
  - `.first()` when multiple matching groups/prices exist (`this.swiming`, `this.increment`, `this.checkC`).
  - `.nth(0)`, `.nth(1)` for stepper `+` buttons or duplicate labels.
  - `.nth(i)` and `.nth(lowestPriceIndex)` for iterating and selecting cards in search results.

### 2.3 Handling Dynamic Elements & Strict Mode
- **Runtime-computed locators live inside methods**, right after building dynamic strings (such as future dates):
  ```js
  const departureLocator = this.page.locator(`[aria-label="${departureLabel}"]`);
  const startDateLocator = this.page.getByRole('checkbox', { name: startDateLabel });
  ```
- **Strict-mode problem solving:** In `AttractionsBook.js`, Subir explicitly switched from `getByLabel()` to `getByRole('checkbox', { name: startDateLabel })` and left a clear comment explaining why (`gridcell` + `checkbox` shared the same `aria-label`).
- **AI Self-Healing hook:** For brittle/experimental clicks, `HotelBook.js` wraps a click with `healClick(this.page, this.week1, "page.getByText('A Week', { exact: true })")`.

---

## 3. POM Implementation

- **One class per business vertical:** `HotelBook`, `FlightBook`, `AttractionsBook` inside `pageobjects/`.
- **No base class or inheritance hierarchy:** Every POM is a standalone plain JavaScript ES6 `class`.
- **CommonJS imports & named object exports:**
  ```js
  const { expect } = require('@playwright/test');
  // optional AI helper import when needed:
  const { healClick } = require('../ai/locatorAdvisor');

  class HotelBook {
      // ...
  }

  module.exports = { HotelBook };
  ```
- **Self-contained entry point:** Each Page Object defines its own `async goTo()` navigating to `'https://www.booking.com/'` and its own dismiss locator (`dismiss1`, `dismiss2`, `dismiss3`).
- **Multi-tab flows handled inside the POM:** Methods opening a new browser tab return `newPage`, which the spec then passes into the next validation method (`validatePropertyPage(newPage, lowestPrice)`).

---

## 4. Constructor and Method Patterns

### 4.1 Constructor Pattern
Every POM follows the same constructor layout:
1. Receive `page` and store `this.page = page;`.
2. Declare static page locators top-to-bottom in **user-journey order** (modal dismiss → search inputs → date picker → occupancy → submit → filters → results).
3. Group filter locators using inline section comments (`// Filter Start` ... `//Filters End`).

```js
constructor(page) {
    this.page = page;
    this.dismiss3 = page.getByRole('button', { name: 'Dismiss sign-in info.' });
    this.attractions = page.locator('#attractions');
    this.destination = page.getByPlaceholder('Where are you going?');
    this.bigB = page.getByText('Big Ben', { exact: true });

    //Filters
    this.tours = page.locator('label').filter({ hasText: 'Tours' });
    this.fCancel = page.locator('label').filter({ hasText: 'Free cancellation' });
    this.english = page.locator('label').filter({ hasText: 'English' });
    this.night = page.getByText('Evening and night');
    this.bReview = page.getByText('Best reviewed', { exact: true });
    //Filters End
}
```

> **Note:** Dynamic locators (dates, cards in loops, new-tab elements) and occasional single-use buttons (`search-button`, `Next month`, `Reserve`, `I'll reserve`) are created directly inside the async methods via `this.page` or `newPage`.

### 4.2 Method Pattern
- **Workflow-oriented `async` methods:** Instead of one method per single click, Subir groups logical user phases into methods (`goTo`, `miscSTeps`, `childRoom`, `filtersU`, `lowPrice`, `openLowestPricedProperty`, `validatePropertyPage`).
- **State passing via return values:**
  - `lowPrice()` returns `{ lowestPrice, lowestPriceIndex }`.
  - `openLowestPricedProperty(lowestPriceIndex)` returns `newPage`.
  - `selectHighestPricedFlight()` returns `highestPrice`.
- **Iterative UI interactions:** Uses `for` loops for repeated clicks/selects (`childRoom`, price card loops) and `while` loops for calendar month pagination (`selectDate`).
- **Logging inside methods:** Uses `console.log(...)` generously to print runtime dates, price arrays, lowest/highest prices, page titles, and verification confirmation messages.

---

## 5. Spec File Structure (`tests/bookingUAT.spec.js`)

Subir's spec file pattern is intentionally flat, linear, and easy to read:

1. **Imports at top (CommonJS):**
   - `const { test, expect } = require('@playwright/test');`
   - All Page Object classes from `../pageobjects/...`
   - AI failure-handling helpers from `../ai/...`
2. **Global failure hook (`test.afterEach`):**
   - Checks `if (testInfo.status !== testInfo.expectedStatus)`.
   - Captures a full-page screenshot (`testInfo.outputPath('failure.png')`), collects failure context, runs Gemini Failure Analysis (`saveFailureReport`), and runs `getLocatorSuggestion` if `isLocatorFailure(failureData)` is true.
3. **Top-level `test(...)` blocks (no `test.describe`, no `test.step`, no custom fixtures):**
   - Uses Playwright's built-in `{ page }` fixture.
   - Instantiates the Page Object inside each test (`const hotelBookPage = new HotelBook(page);`).
   - Calls POM workflow methods sequentially from top to bottom.
   - Uses `test.setTimeout(120000);` inside long-running tests when needed.
   - Occasionally passes runtime inputs/locators from the spec into a POM method (`numberOfChildren`, `ageDropdowns`).

---

## 6. JavaScript Conventions

| Aspect | Observed Convention in Repository |
| :--- | :--- |
| **Module System** | CommonJS (`require()` / `module.exports = { ClassName }`) in all POMs, specs, and `ai/` helpers |
| **Indentation** | 4 spaces in `pageobjects/` and `ai/`; 2 spaces in `tests/bookingUAT.spec.js` and `playwright.config.js` |
| **Quotes & Semicolons** | Semicolons used consistently; single quotes preferred, double quotes used freely when strings contain apostrophes (`"Cox's Bazar"`, `"I'm flexible"`, `"I'll reserve"`) or inconsistently in `getByTestId("...")` |
| **Async/Await** | Every POM action method and test callback is `async` with explicit `await`; `Promise.all` used for new-tab events |
| **Loops & Array Ops** | Classic `for (let i = 0; i < count; i++)` and `while` loops in `HotelBook`/`FlightBook`; chained `.filter(...).map(...)` + `Math.min(...prices)` in `AttractionsBook` |
| **Number Parsing** | Strips currency symbols/commas using `parseInt(priceText.replace(/[^0-9]/g, ''))` or `Number(priceText.replace(/\D/g, ''))` |
| **Date Handling** | Native `new Date()`, `setDate(...)`, and `toLocaleDateString('en-US', { ... })` — zero external date libraries |
| **Comments** | Section markers (`// Filter Start`, `//Hotel Book`), inline explanations for tricky fixes (`// CHANGED: ... Reason: ...`), and TODO reminders (`// Need AI Powered here...`) |
| **Error Handling** | `try/catch` reserved for AI healing (`healClick`), JSON parsing (`parseAnalysis`), and file reading (`getSourceContext`); test methods let Playwright throw naturally so `test.afterEach` catches failures |
| **Console Output** | Descriptive `console.log()` checkpoints throughout POMs and AI hooks |

---

## 7. Assertion Practices

- **Assertions live inside Page Object methods** (specifically in `goTo()`, validation methods like `validatePropertyPage()`, `validateFlightPage()`, `findLowestPriceAndValidate()`, and mid-flow checks in `reSelect()` / `searchAttraction()`).
- **Web-first Playwright assertions used:**
  - `await expect(this.page).toHaveTitle(/Booking.com/);`
  - `await expect(this.page.getByText('An error occurred while trying to perform your search')).toBeVisible();`
  - `await expect(this.destination).toBeEnabled();`
- **Value assertions used for cross-page data validation:**
  - `await expect(secondPagePrice).toBe(lowestPrice);` (`HotelBook.js`)
  - `expect(nextPagePrice).toBe(highestPrice);` (`FlightBook.js`)
  - `expect(newPageTitle.trim()).toBe(previousPageTitle.trim());` (`AttractionsBook.js`)

---

## 8. Waiting and Synchronization

Subir uses a **hybrid synchronization style** combining Playwright's built-in waits with short fixed delays to stabilize Booking.com's dynamic re-renders:

- **Explicit Playwright waits:**
  - `await locator.waitFor()` / `await locator.waitFor({ state: 'visible' })`
  - `await newPage.waitForLoadState()` / `await page1.waitForLoadState('networkidle')`
  - `await this.page.context().waitForEvent('page')` paired with `.click()` inside `Promise.all`
  - `await expect(this.destination).toBeEnabled()`
- **Typing stabilization for autocomplete fields:**
  - `pressSequentially("Cox's Bazar")` and `pressSequentially('Big Ben', { delay: 100 })`
- **Fixed delays (`waitForTimeout`):**
  - Short UI settle delays (`300ms`, `400ms`, `500ms`, `700ms`) between stepper clicks, filter toggles, and autocomplete inputs.
  - Longer waits (`2000ms`) after search input, filter re-renders, and before reading card prices or clicking Reserve.

---

## 9. Naming Conventions

| Element | Pattern Observed | Real Examples |
| :--- | :--- | :--- |
| **POM Folder** | lowercase, single word | `pageobjects/` |
| **POM Files & Classes** | `PascalCase` (`<Feature>Book.js`) | `HotelBook.js`, `FlightBook.js`, `AttractionsBook.js` |
| **Spec Files** | `camelCase` + `.spec.js` | `bookingUAT.spec.js` |
| **AI Helper Files** | `camelCase.js` | `failureCollector.js`, `promptBuilder.js`, `failureAnalyzer.js`, `locatorAdvisor.js` |
| **Spec POM Instances** | `camelCase` ending in `Page` | `hotelBookPage`, `flightBookPage`, `attractionsBookpage` |
| **Test Names** | `<Feature> <Type> UAT` | `'Hotel Booking UAT'`, `'Flights Booking UAT'`, `'Attractions Page UAT'` |
| **POM Methods** | Action-oriented `camelCase` (short or descriptive) | `goTo`, `miscSTeps`, `childRoom`, `filtersU`, `lowPrice`, `openLowestPricedProperty`, `validatePropertyPage`, `searchFlight`, `selectDate`, `reSelect`, `selectHighestPricedFlight`, `searchAttraction`, `filtersA`, `findLowestPriceAndValidate` |
| **Locator Variables** | Short, informal `camelCase` (often numbered or abbreviated) | `dismiss1`/`2`/`3`, `going`, `hardLoc`, `flexLoc`, `week1`, `month1`, `datePick1`, `unKnown`, `child1`, `rechild`, `button1`/`2`/`3`, `swiming`, `kilo`, `fClick`, `rValue`, `originL`, `destinationL`, `canSelect`, `kolSelect`, `bigB`, `fCancel`, `bReview` |

---

## 10. Real Examples from Existing Source Code

### Example A — Multi-Tab Selection & Cross-Page Price Validation (`pageobjects/HotelBook.js`)
Shows Subir's signature pattern: loop over cards → parse currency text → return index/price → open new tab with `Promise.all` → validate on `newPage`.

```js
async openLowestPricedProperty(lowestPriceIndex) {

    const propertyCards = this.page.getByTestId("property-card-container");

    const [newPage] = await Promise.all([
        this.page.context().waitForEvent('page'),
        propertyCards
            .nth(lowestPriceIndex)
            .getByTestId("availability-cta-btn")
            .click()
    ]);
    await newPage.waitForLoadState();
    return newPage;
}
```

### Example B — Dynamic Date Calculation & Strict-Mode-Safe Calendar Navigation (`pageobjects/AttractionsBook.js`)
Shows how Subir avoids hardcoded dates and documents DOM fixes inline.

```js
const formatAttractionDate = (date) =>
    date.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric'
    });

const startDateLabel = formatAttractionDate(startDate);

// CHANGED: Use getByRole('checkbox') instead of getByLabel().
// Reason: Booking.com has two elements with the same aria-label for a date: gridcell + checkbox.
const startDateLocator = this.page.getByRole('checkbox', {name: startDateLabel});

while (!(await startDateLocator.isVisible())) {
    await this.page.getByRole('button', { name: 'Next month' }).click();
}

await startDateLocator.click();
```

### Example C — Spec File Flow Calling POM Methods (`tests/bookingUAT.spec.js`)
Shows how clean and readable Subir keeps his spec tests by delegating mechanics to the POM.

```js
test('Flights Booking UAT', async ({ page }) => {

  const flightBookPage = new FlightBook(page);
  await flightBookPage.goTo();
  await flightBookPage.searchFlight();
  await flightBookPage.selectDate();
  await flightBookPage.reSelect();
  const highestPrice = await flightBookPage.selectHighestPricedFlight();
  await flightBookPage.validateFlightPage(highestPrice);

});
```

---

## 11. Assessment: What Already Works Well vs. Opportunities to Improve

### What You Are Already Doing Well (Keep Doing This!)
- **Clean, readable specs:** Your `bookingUAT.spec.js` reads like a high-level business scenario because UI mechanics stay inside your POM classes.
- **Race-free multi-tab handling:** Wrapping `waitForEvent('page')` and `.click()` together inside `Promise.all(...)` in both `HotelBook.js` and `AttractionsBook.js` is the exact Playwright best practice.
- **Dynamic future dates:** Computing `today + 30 days` and `today + 10 days` ensures your suite does not silently break when calendar months roll over.
- **Strict-mode awareness:** Your fix in `AttractionsBook.js` (`getByLabel` → `getByRole('checkbox')` with a clear explanation comment) is a great habit.
- **Practical AI experimentation:** Keeping the AI failure analysis & locator advisor in a separate `ai/` folder keeps your POMs clean and decoupled.

### Summary of Improvements (Essential Fixes vs. Optional Improvements)

| # | Area | Category | File(s) |
| :-: | :--- | :--- | :--- |
| 1 | Remove `test.only` + add `forbidOnly` for CI | **Essential Fix** | `tests/bookingUAT.spec.js`, `playwright.config.js` |
| 2 | Fix silent no-op `await this.waitE.first()` & replace fixed `waitForTimeout` | **Essential Fix** | `pageobjects/HotelBook.js` |
| 3 | Prevent potential infinite `while` loop in calendar pickers | **Essential Fix** | `pageobjects/FlightBook.js`, `pageobjects/AttractionsBook.js` |
| 4 | Align card & price lookup per card in Attractions (prevent index mismatch) | **Essential Fix** | `pageobjects/AttractionsBook.js` |
| 5 | Replace hashed/obfuscated CSS classes with resilient semantic locators | **Essential Fix** | `pageobjects/HotelBook.js`, `FlightBook.js`, `AttractionsBook.js` |
| 6 | Handle optional sign-in popup safely & align `expect.timeout` | **Optional Improvement** | `pageobjects/*.js`, `playwright.config.js` |
| 7 | Use descriptive locator names & reuse constructor locators | **Optional Improvement** | `pageobjects/HotelBook.js`, `FlightBook.js` |
| 8 | Parameterize hardcoded search data with default values | **Optional Improvement** | `pageobjects/HotelBook.js`, `FlightBook.js`, `AttractionsBook.js` |
| 9 | Fix cross-platform stack parsing & `getByRole` healing in `ai/` | **Optional Improvement** | `ai/failureCollector.js`, `ai/locatorAdvisor.js` |

---

## 12. Detailed Before-and-After Improvements

### Improvement 1 — Accidental `test.only` Skipping Flights & Attractions *(Essential Fix)*

#### 1. My Current Approach
In `tests/bookingUAT.spec.js`:
```js
test.only('Hotel Booking UAT', async ({ page }) => {
  // ...
});

test('Flights Booking UAT', async ({ page }) => { ... });
test('Attractions Page UAT', async ({ page }) => { ... });
```

#### 2. Suggested Approach
In `tests/bookingUAT.spec.js`:
```js
test('Hotel Booking UAT', async ({ page }) => {
  // ...
});
```
And in `playwright.config.js`:
```js
export default defineConfig({
  testDir: './tests',
  forbidOnly: !!process.env.CI,
  // ...
});
```

#### 3. Why Is It Better?
Right now, `test.only` causes `npx playwright test` (and your GitHub Actions workflow) to **skip `Flights Booking UAT` and `Attractions Page UAT` completely**. Adding `forbidOnly: !!process.env.CI` makes CI fail loudly if `test.only` is ever left in by mistake, while still letting you run a single test locally via `npx playwright test -g "Hotel Booking UAT"`.

#### 4. When Should I Use It?
Always. Use `-g "Hotel Booking UAT"` on the CLI during local debugging instead of editing `test.only` into source files.

#### 5. Recommendation
**Update the existing implementation** right away.

---

### Improvement 2 — Silent No-Op Locator Statement & Fixed `waitForTimeout` *(Essential Fix)*

#### 1. My Current Approach
In `pageobjects/HotelBook.js`:
```js
async filtersU() {
    await this.swiming.click();
    await this.page.waitForTimeout(2000);
    await this.waitE.first();
    await this.airCondition.click();
    await this.page.waitForTimeout(2000);
    await this.reRender.waitFor({ state: 'visible' });
    await this.page.waitForTimeout(2000);
    await this.kilo.click();
    await this.page.waitForTimeout(2000);
}
```

#### 2. Suggested Approach
```js
async filtersU() {
    await this.swiming.click();
    await expect(this.airCondition).toBeVisible();
    await this.airCondition.click();
    await expect(this.kilo).toBeVisible();
    await this.kilo.click();
    await expect(this.propertyCards.first()).toBeVisible();
}
```

#### 3. Why Is It Better?
- `await this.waitE.first();` is a **no-op**: `.first()` returns a synchronous `Locator` object, not a Promise, so `await` resolves immediately without waiting for anything.
- Four `waitForTimeout(2000)` calls add **8 guaranteed seconds** even when the page is ready in 300ms — yet still fail if Booking.com takes 2.5 seconds on a slow network.
- Waiting on real UI readiness (`expect(locator).toBeVisible()`) finishes immediately when ready and retries automatically when slow.

#### 4. When Should I Use It?
Use web-first waits everywhere a filter, modal, or list re-renders. Only fall back to a short `waitForTimeout` temporarily while debugging an animation/debounce with no observable DOM signal (and look for a network response or DOM state change to replace it).

#### 5. Recommendation
**Update the existing implementation** (at minimum fix `await this.waitE.first()`), and **use web-first waits in all future code**.

---

### Improvement 3 — Guarding Calendar `while` Loops Against Infinite Loops *(Essential Fix)*

#### 1. My Current Approach
In `pageobjects/FlightBook.js` (and similarly in `pageobjects/AttractionsBook.js`):
```js
while (!(await departureLocator.isVisible())) {
    await this.page.getByRole('button', { name: /Next Month/i }).click();
}
await departureLocator.click();
```

#### 2. Suggested Approach
```js
const maxMonths = 12;
let attempts = 0;

while (!(await departureLocator.isVisible())) {
    if (attempts >= maxMonths) {
        throw new Error(`Departure date "${departureLabel}" not found after advancing ${maxMonths} months.`);
    }
    await this.page.getByRole('button', { name: /Next Month/i }).click();
    attempts++;
}
await departureLocator.click();
```

#### 3. Why Is It Better?
If Booking.com changes the date `aria-label` format by even one comma, the unguarded `while` loop clicks "Next Month" endlessly until the entire 70-second test times out with a confusing generic timeout error. A bounded loop fails in seconds with an exact message telling you which date label wasn't found.

#### 4. When Should I Use It?
Whenever you write a `while` loop over UI pagination (calendars, tables, carousels, "Load more" buttons).

#### 5. Recommendation
**Update the existing implementation** in both `FlightBook.js` and `AttractionsBook.js`, and keep this guard pattern for all future pagination loops.

---

### Improvement 4 — Keeping Card & Price Guaranteed in Sync (`AttractionsBook.js`) *(Essential Fix)*

#### 1. My Current Approach
In `pageobjects/AttractionsBook.js`:
```js
const values = await this.page.locator('.bc946a29db').allTextContents();
const prices = values
    .filter(value => value.startsWith('Current price from'))
    .map(value => Number(value.replace(/[^\d]/g, '')));

const lowestPrice = Math.min(...prices);
const lowestPriceIndex = prices.indexOf(lowestPrice);

const cards = this.page.locator('.css-1u3fncl');
const card = cards.nth(lowestPriceIndex);
```

#### 2. Suggested Approach
Follow the same card-scoped pattern you already wrote in `HotelBook.lowPrice()` and `FlightBook.selectHighestPricedFlight()`:
```js
const cards = this.page.locator('.css-1u3fncl');
await expect(cards.first()).toBeVisible();

const cardCount = await cards.count();
let lowestPrice = Infinity;
let lowestPriceCard = null;

for (let i = 0; i < cardCount; i++) {
    const card = cards.nth(i);
    const priceLocator = card.getByText(/^Current price from/);
    if (await priceLocator.count() === 0) continue;

    const priceText = await priceLocator.first().textContent();
    const price = Number(priceText.replace(/[^\d]/g, ''));

    if (price < lowestPrice) {
        lowestPrice = price;
        lowestPriceCard = card;
    }
}

if (!lowestPriceCard) {
    throw new Error('No attraction cards with a valid price were found.');
}
```

#### 3. Why Is It Better?
Querying prices and cards separately assumes a strict 1-to-1 match. If even one attraction card is sold out (no price) or has an extra promo banner, `prices` becomes shorter than `cards`, and `cards.nth(lowestPriceIndex)` silently opens the **wrong attraction**! Looping per card guarantees the price belongs to that exact card and also handles empty results cleanly instead of `Math.min()` returning `Infinity`.

#### 4. When Should I Use It?
Always when selecting an item from a list/grid based on a value inside each item (lowest price, highest rating, matching status).

#### 5. Recommendation
**Update the existing implementation** in `AttractionsBook.js` — you already use this stronger pattern in `HotelBook.js` and `FlightBook.js`!

---

### Improvement 5 — Avoiding Obfuscated Hash CSS Classes *(Essential Fix)*

#### 1. My Current Approach
In `pageobjects/HotelBook.js` and `pageobjects/AttractionsBook.js`:
```js
this.month1 = page.locator('.fb1145c89b', { hasText: 'Jan' });
// and in AttractionsBook.js:
const values = await this.page.locator('.bc946a29db').allTextContents();
const cards = this.page.locator('.css-1u3fncl');
```

#### 2. Suggested Approach
Anchor to semantic roles, visible text, or `data-testid` attributes instead of build-generated hashes:
```js
this.month1 = page
    .getByTestId('searchbox-datepicker-flexible-dates-container')
    .getByText('Jan', { exact: true });

// For cards, scope via a stable testid or article/link container:
const cards = this.page.locator('[data-testid="card"]').or(
    this.page.locator('div').filter({ has: this.page.getByTestId('card-title') })
);
```
*(Verify exact `data-testid` / `role` on the live Booking.com DOM before updating.)*

#### 3. Why Is It Better?
Class names like `.fb1145c89b`, `.bc946a29db`, and `.css-1u3fncl` are generated automatically by CSS-in-JS/bundlers and change whenever Booking.com ships a frontend build — causing false test failures even though the UI didn't change.

#### 4. When Should I Use It?
Whenever a locator uses a random-looking hash class. Keep semantic CSS classes only when no `role`, `label`, `placeholder`, `text`, or `data-testid` exists.

#### 5. Recommendation
**Consider for future code** immediately, and **update existing hash selectors** whenever you next touch those flows.

---

### Improvement 6 — Handling Optional Popups & Aligning `expect.timeout` *(Optional Improvement)*

#### 1. My Current Approach
In `pageobjects/HotelBook.js`:
```js
await this.dismiss1.click();
```
And in `playwright.config.js`:
```js
timeout: 70 * 1000, // Global timeout for each test (60s)
expect: {
  timeout: 70 * 1000,  // Timeout for assertions (60s)
},
```

#### 2. Suggested Approach
In `pageobjects/HotelBook.js` (only when a popup is intermittent):
```js
if (await this.dismiss1.isVisible({ timeout: 3000 }).catch(() => false)) {
    await this.dismiss1.click();
}
```
And in `playwright.config.js`:
```js
timeout: 70 * 1000, // Global timeout for each test (70s)
expect: {
  timeout: 15 * 1000, // Fail assertions fast instead of waiting 70s
},
```

#### 3. Why Is It Better?
- Booking.com's "Dismiss sign-in info." popup does not appear on every visit or region. Checking visibility with a short timeout prevents false failures when the popup isn't shown, while still clicking it immediately when it is.
- Setting `expect.timeout` equal to the full test timeout (`70s`) means a failing assertion hangs for the entire test duration instead of failing cleanly in `15s` and leaving time for `afterEach` screenshot/AI collection.

#### 4. When Should I Use It?
Use guarded dismiss clicks **only** for genuinely optional overlays (cookie banners, marketing popups) — never for core flow buttons that *must* be present. Keep `expect.timeout` shorter than `timeout` in every project.

#### 5. Recommendation
**Consider for future code**, and optionally update `expect.timeout` in `playwright.config.js` so your `afterEach` AI hook always has time to run.

---

### Improvement 7 — Reusing Constructor Locators & Descriptive Naming *(Optional Improvement)*

#### 1. My Current Approach
In `pageobjects/HotelBook.js`:
```js
// Declared in constructor:
this.unKnown = page.getByTestId('occupancy-config');
this.button2 = page.getByRole('button', { name: 'Done' });
this.button3 = page.getByRole('button', { name: 'Search' });
this.prices = page.getByTestId("price-and-discounted-price");
this.propertyCards = page.getByTestId("property-card-container");

// Then re-created inline inside lowPrice() instead of reusing this.prices / this.propertyCards:
await this.page.getByTestId("price-and-discounted-price").first().waitFor();
const propertyCards = this.page.getByTestId("property-card-container");
```

#### 2. Suggested Approach
```js
// Constructor: self-documenting names
this.occupancyButton = page.getByTestId('occupancy-config');
this.occupancyDoneButton = page.getByRole('button', { name: 'Done' });
this.searchButton = page.getByRole('button', { name: 'Search' });
this.prices = page.getByTestId('price-and-discounted-price');
this.propertyCards = page.getByTestId('property-card-container');

// Inside lowPrice(): reuse constructor properties
await this.prices.first().waitFor();
const cardCount = await this.propertyCards.count();
```

#### 3. Why Is It Better?
If `price-and-discounted-price` ever changes, you only update **one line** in the constructor instead of hunting through 3 methods. Descriptive names like `occupancyButton` and `searchButton` make methods readable months later without scrolling back up to the constructor.

#### 4. When Should I Use It?
For every new locator you add going forward. No need to bulk-rename working code unless you're already refactoring a class.

#### 5. Recommendation
**Keep your existing working names for now** to avoid churn; **adopt descriptive names and reuse `this.<locator>` in all future code**.

---

### Improvement 8 — Parameterizing Hardcoded Test Data with Safe Defaults *(Optional Improvement)*

#### 1. My Current Approach
In `pageobjects/FlightBook.js`:
```js
async searchFlight() {
    await this.dismiss2.click();
    await this.fClick.click();
    await this.rValue.click();
    await this.originL.fill('Toronto Canada');
    await this.page.waitForTimeout(300);
    await this.destinationL.fill('Kolkata India');
}
```

#### 2. Suggested Approach
```js
async searchFlight(origin = 'Toronto Canada', destination = 'Kolkata India') {
    await this.dismiss2.click();
    await this.fClick.click();
    await this.rValue.click();
    await this.originL.fill(origin);
    await this.destinationL.fill(destination);
}
```

#### 3. Why Is It Better?
Using JavaScript default parameter values means your existing spec call `await flightBookPage.searchFlight()` continues to work with **zero changes**, while new tests can immediately reuse the exact same method for a different route (`await flightBookPage.searchFlight('London', 'New York')`).

#### 4. When Should I Use It?
Whenever a workflow method enters specific text (cities, search queries, passenger counts, filter labels) that another test might want to vary.

#### 5. Recommendation
**Consider for future code** (and apply opportunistically whenever you add a second test scenario to an existing Page Object).

---

### Improvement 9 — Cross-Platform Stack Parsing & `role` Healing in `ai/` *(Optional Improvement)*

#### 1. My Current Approach
In `ai/failureCollector.js`:
```js
const match = stack.match(/\s+at .*?\(?([A-Za-z]:\\.*?):(\d+):(\d+)\)?/);
```
And in `ai/locatorAdvisor.js`:
```js
case 'role':
    healedLocator = page.getByRole(suggestion.value);
    break;
```

#### 2. Suggested Approach
In `ai/failureCollector.js` (supports both Windows `C:\...` and Linux `/home/...` in GitHub Actions):
```js
const match = stack.match(/\s+at .*?\(?((?:[A-Za-z]:\\|\/)[^():\n]+):(\d+):(\d+)\)?/);
```
And in `ai/locatorAdvisor.js` (support optional accessible name from AI JSON):
```js
case 'role':
    healedLocator = suggestion.name
        ? page.getByRole(suggestion.value, { name: suggestion.name })
        : page.getByRole(suggestion.value);
    break;
```

#### 3. Why Is It Better?
- Your `.github/workflows/playwright.yml` runs on `ubuntu-latest`, where file paths start with `/` instead of `C:\`. Without supporting `/` paths, `extractFailureLocation()` returns `null` in CI and Gemini misses the source code snippet!
- Calling `page.getByRole('button')` without `{ name }` matches every button on the page and fails strict mode; allowing an optional `name` makes `role` healing actually work on real pages.

#### 4. When Should I Use It?
Whenever your tests run in Linux CI (GitHub Actions) or when expanding `healClick()` beyond `text` locators.

#### 5. Recommendation
**Consider for future AI layer iterations** — small 2-line fixes that unlock full CI reliability for your Gemini assistant.

---

## Quick Checklist for Future Tasks in Subir's Style

When adding new automation to Subir's codebase:
1. Check `pageobjects/` and `tests/` first to reuse existing locators and methods.
2. Keep **JavaScript + CommonJS** (`require` / `module.exports`) — never migrate to TypeScript or ESM.
3. Keep the existing directory structure (`pageobjects/`, `tests/`, `ai/`) — no new layers or unnecessary abstractions.
4. Store `this.page = page` and static locators in `constructor(page)` in user-flow order; build runtime/dynamic locators inside `async` methods.
5. Keep spec files linear and readable with `{ page }`, POM instantiation inside `test(...)`, and workflow method calls passing state via return values.
6. Follow Subir's style by default, and whenever a cleaner or safer Playwright pattern exists, demonstrate it separately using the 5-part improvement format so he can decide whether to adopt it.
