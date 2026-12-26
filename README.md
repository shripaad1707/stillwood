# Stillwood

Live: https://stillwood-main.vercel.app

The `public` folder is the website; nothing else in here is shown to visitors.

To put a change online: push it to `main`, then make a new production deployment of the Vercel project `stillwood` from this repository. If you connect this repository in Vercel (project, Settings, Git), that happens by itself with every push.

## public
The finished site. There is no build step: Vercel shows the `public` folder as it is.
To try it on your computer, open a terminal in `public/` and run `npx serve`. Opening `index.html` with a double click will not work, because browsers block the picture effects that way.

| File | What you change there |
| --- | --- |
| `index.html` | the words of every page, in order |
| `data.js` | what changes on the pages: `ROOMS` (Spaces), `FORMS` (the shapes and last words on the plain page), collections, studies, quotes, questions, photo credits, and `TILES` (where each photo on the tablet leads) |
| `styles.css` | sizes, colours, positions |
| `main.js` | the opening, the way into the tablet (`FLY`), how fast the page glides (`PACE`, in screens per second), cards, inner pages and panels |
| `gl.js` | the four picture effects: tablet, reeded glass, opening slats, turning book |
| `img/share.jpg` | the picture shown when someone shares the link |
| `img/` | photos: replace a file with one of the same name and shape |

### The pages
Tablet, Stillwood, plain page, Collections, Spaces, Our Work, Rooms you never want to leave, the book, About, footer.
Every page slides over the one before it: those sections have the class `cover` in `index.html`. How long a page waits before the next one comes is set in `styles.css`: `.cover{height:212lvh}`. How much scrolling sets a page change off is `two` in `main.js` (in pixels).

### Phones and tablets
All rules for them are in `styles.css` under "smaller screens". `--ht`, `--hs`, `--ct` and `--ft` set where titles start, how big they are, where the content starts and the room at the bottom, for every page at once. On phones the book is seen from close by, one page at a time (`watch` in `main.js`), and the scenes lean with the phone where the browser allows it.

### The tablet
- `img/bg-tab.webp` is your scene, `img/bg-tab-p.webp` the taller version for phones.
- `img/tab-tiles.webp` holds the 12 photos that scroll on the screen, as a sheet of 4 across and 3 down, 720 × 808 px each. The first row is the left column of the tablet, the second row the middle, the third row the right. `img/tab-tiles-s.webp` is the same sheet for phones, 1600 px wide.

The inquiry form checks what is typed and shows a message. It does not send anything yet.

## Sample content
Stillwood is a concept brand. The studies, products and quotes are samples and are marked as such on the site. Replace them before using the design for a real company.

## Credits
Backgrounds and the tablet scene: your own pictures. Other photographs: free-licence pictures from Unsplash and Pexels, graded to match. The photographers are listed on the site under "Photo credits".
Fonts: Libre Caslon Display, Crimson Pro, Figtree, Baskervville, STIX Two, all SIL Open Font License (texts in `public/fonts/`).
Code: Lenis, MIT License (`public/vendor/LICENSE-lenis.txt`).

## Copyright
Design and code © 2026 Shripaad Koduri. All rights reserved. See `LICENSE.txt`. The line at the bottom of the website is in `index.html` (`foot-b`).
