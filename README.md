# Plastic Money Edge

Add your credit cards by name, pick a shop, and see the card that gives the most back. No card numbers, no login. Everything stays in the browser.

Plain HTML, CSS and JavaScript. No build step: open `index.html`, or serve the folder.

| File | What it does |
| --- | --- |
| `rates.js` | Reward rules for every card, and the list of shops. **Keep this one up to date.** Change a rule, update `CHECKED`, run the tests. |
| `engine.js` | Works out the reward: point blocks, limits, minimum payments, yearly steps, and a year of spending for Next card. |
| `index.html`, `home.js`, `home.css` | The website: live demo, yearly comparison, calculators, questions. Uses the same rates and engine as the app. |
| `app.html` | The app itself. This is what opens from the Home screen icon. |
| Card faces | Drawn in `art.js` (`face`). `STYLE` is 'bold' (big name); 'real' is the other look. Our own drawings: don't add banks' card pictures or logos. |
| `deck.js` | The rolling card deck in the wallet: swipe, arrows, or roll to a card. |
| `tools.js` | The three calculators (minimum due, no-cost EMI, yearly fee). |
| `art.js` | Tile colours, which picture each shop shows, card patterns and icons. No bank, network or shop logos. |
| `pics/` | 3D pictures and the smiley (six moods, `mood_*`): Microsoft Fluent Emoji, MIT licence (`pics/LICENSE`). |
| `app.js`, `style.css`, `index.html` | The app. |
| `sw.js`, `manifest.webmanifest` | Make it installable and work offline. Raise `CACHE` in `sw.js` when you add a file. |
| `test.js` | Run `node test.js`. Includes worked examples from the banks' own terms. |

A new shop goes in `SECTIONS` in `rates.js` (1 online only, 0 in shops only, 2 both). Give it a colour in `TILE` and a picture in `SHOWS` in `art.js`, or it takes its category's.

People can add any card or shop we don't list. Both are saved only in their browser.

## Before launch
- Cards marked `seen: 'search'` (HDFC, AU, HSBC, Standard Chartered, YES, BOBCARD, Federal): we couldn't open the bank's page. Open each one, confirm the rates, then change them to `seen: 'page'`.
- Cards with `pvNote: NOVAL` use our guess for the value of one point. Find the bank's figure.
- Notes that say a monthly limit may apply: find the limit in the bank's terms and add it as `cap`.
- Cards without `fee`: confirm the yearly fee. Next card leaves them out until then.
- Jupiter Edge+: its 10,000-point limit across all shops is only a note. The limit for each shop is counted.
- Check that the name is free to use (trademark, Play Store, domain).

The font is Anek Latin, under the SIL Open Font License.
