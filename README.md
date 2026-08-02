# Automation exercise – test.netlify.app

Playwright script that fills in the contact form on https://test.netlify.app/, changes the number of employees, submits it, and confirms it reached the thank you page.

## Running it

```
npm install
npx playwright install chromium
node automation.js
```

`npm install` gets the library, `npx playwright install chromium` downloads the actual browser. They're two separate downloads.

By default it runs headless. To watch it run:

```
HEADLESS=false node automation.js
```

## What it does

1. Opens the page
2. Fills in Name, Email, Phone, Company and Website
3. Changes Number of Employees from 1-10 to 51-500
4. Takes a screenshot (`before-submit.png`)
5. Clicks "Request a call back"
6. Waits for the thank you page and logs to the console

## Output

- `before-submit.png` – the completed form, just before submitting
- `thank-you.png` – the thank you page
- `failure.png` – only created if something goes wrong

## A few decisions

**Locators.** I used `getByLabel("Email")` rather than CSS selectors like `#email`. Every field on this form has a proper `<label for="...">`, so the label-based version works and doesn't break if someone changes the markup or the styling. It also reads closer to what a user actually sees.

**Screenshot placement.** The instructions list the screenshot before the employees dropdown. I put it after. Both satisfy "before clicking the button", but taking it last means the screenshot also shows the dropdown was changed, so it doubles as proof the bonus worked.

**Waiting for the thank you page.** The form is `<form action="thank-you.html">` with no method, so it submits as a GET and does a real page navigation. That means all the form data ends up in the URL:

```
thank-you.html?name=Ido+Maori&email=...&number_of_employees=51-500
```

I wait with `page.waitForURL(/thank-you/)` using a regex rather than a glob, because the query string gets appended and a pattern like `**/thank-you.html` wouldn't match it.

The URL is also useful as evidence – `number_of_employees=51-500` shows the browser really submitted the new value, not just that `selectOption` didn't throw.

**Error handling.** Everything is wrapped in try/catch/finally. The `finally` closes the browser even when the script fails, otherwise a failed run leaves a Chromium process behind. The `catch` takes a screenshot before closing, because once the browser is gone you have no idea what the page looked like when it broke.

## One thing worth flagging on the site

The website field is `<input type="url">` but its placeholder is `example.com`. Typing exactly what the placeholder suggests fails the browser's built-in validation, so the form silently refuses to submit — and Playwright doesn't complain, because the click itself succeeded. The script uses a full `https://` URL.
