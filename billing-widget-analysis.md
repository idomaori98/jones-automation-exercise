# Billing widget – notes

## How I looked at it

I only had a screenshot, so I couldn't actually click anything. I split what I found into two groups: things that are clearly wrong from the image, and things I'd want to check on a real build. For the second group I wrote down what I'd check.

One thing I paid attention to: the question says this is a global SaaS company. So I went through the form as if I were a customer in Israel rather than in the US.

## What I found

**1. There's no CVV field.**

The form asks for the card number, expiry, name and address, but never the 3-digit code on the back. That code is the main way of checking that whoever is paying actually holds the card. Without it, fraud goes up, and some payment providers won't even approve a setup like this for online payments.

**2. There's no country field, and the region dropdown is US-only.**

The address section asks for street, city, "State or Province" and postal code. It never asks which country. The dropdown says "Select a state", so I assume it's a list of US states.

For a global company this means a customer outside the US simply can't fill the form in correctly. It also causes problems later, because the country is needed to work out VAT and to check the address against the bank's records.

**3. The amount doesn't say which currency.**

It just says `30.00`. For a company selling worldwide, 30 dollars, 30 euros and 30 shekels are three different charges. The customer is being asked to approve a payment without knowing how much it actually is.

**4. Nothing seems to stop an expired date.** *(would need to check)*

Month and Year are two separate dropdowns, so you can pick a month that's already passed in the current year, or a past year altogether. I can't tell from an image whether that gets rejected.

*Check:* pick last month with this year selected, and submit.

**5. The Continue button gives no feedback.** *(would need to check)*

There's no loading or disabled state on it. If someone clicks twice because the page feels slow, and the button isn't blocked, the card could be charged twice. That's the worst thing that can happen on a payment screen, because you have to refund it and the customer loses trust.

*Check:* slow the connection down, double-click Continue, and see if two charges appear.

**6. The form makes the user do work the system should do.**

Two examples:

- *Card Number (No dashes or spaces)* – people read card numbers in groups of four, because that's how they're printed. Removing the spaces is one line of code. Asking the user to do it just creates typos on the most important field.
- *Card Type* – this can be worked out from the first digits of the card number. Letting the user choose it means they can pick VISA and then type a Mastercard number, and get a decline they don't understand.

**7. The name is split into First / MI / Last.**

Cards have one name printed on them, not three parts. Splitting it causes problems for anyone whose name doesn't fit that pattern, and it can cause a mismatch when the bank checks the name. "MI" also isn't obvious – I only know it means Middle Initial because I've seen US forms before.

## Smaller things

- The second address line has no label at all, so a screen reader just announces an empty text box.
- "* indicates required information" is written at the bottom, underneath all the fields it's explaining.
- "Continue" doesn't say whether it charges the card or moves to a review step.
- Cancel sits right next to Continue, so one misclick loses everything you typed.

## Test cases

**TC-01 – An expired card should be rejected**

Priority: high

1. Fill in all fields with valid details.
2. Under Expiration, select the current year.
3. Select the month before the current one.
4. Click Continue.

Expected: the form doesn't submit. An error appears next to the expiry fields saying the card has expired. Nothing is sent to the payment provider.

---

**TC-02 – Double-clicking Continue shouldn't charge twice**

Priority: critical

1. Fill in all fields with valid details.
2. Slow the connection down (Fast 3G in DevTools).
3. Click Continue twice quickly.
4. Check the network tab and the payment provider's dashboard.

Expected: only one charge is created. Ideally the button disables itself after the first click.

---

**TC-03 – A card number typed with spaces should be accepted**

Priority: medium

1. In Card Number, type `4111 1111 1111 1111` with the spaces.
2. Fill in the rest of the form.
3. Click Continue.

Expected: it's accepted. The spaces are removed automatically before the number is sent.

## The most severe problem, and what I'd do about it

Three of these could be argued for. The missing CVV is the biggest security hole, and the double-charge risk is the worst thing that can happen to any single customer. But I'd pick **the missing country field**.

My reasoning: it's the only one that stops people from buying at all. Someone outside the US can't complete this form, and there's no way around it. The other two are serious, but the customer can still pay.

**What I'd change:**

Add Country as the *first* field in the address section, not the last. It has to come first because it decides what the fields underneath it should look like:

- In the US, "State" stays a dropdown and the postal code is called ZIP.
- In the UK, it becomes a free text "County (optional)" and the postal code is called Postcode and allows a space.
- In countries with no postal code, the field is hidden.

I'd pre-fill the country based on where the customer is, but let them change it.

I'd also show the currency next to the amount at the same time, since it's the same underlying problem – the form assumes everyone is American.

If this needed shipping quickly, I'd start with the country field and let the region be free text everywhere except the US. Free text isn't ideal, but it lets people pay, which is the point.

To check it worked, I'd look at how many customers outside the US get through checkout, before and after.
