# Zoe's pink moon

My little personal site: a slowly spinning pink-and-lavender moon under a soft sunset sky, with a diary, a collection of favorite things, and a mailbox for letters.

When the page opens, I daydream about picking a star and flying to the moon, then float up into a cozy night village on the moon. Walk along the path in a spacesuit and stop at a house to open it: my cottage (About), the library (Diary), the observatory (Collection) and the post office (Letters).

**Live:** https://luckyzoe186-wzy.github.io

Plain HTML, CSS and JavaScript. No build step and nothing to install; GitHub Pages serves the files as they are.

## Where to edit

| What | File |
| --- | --- |
| Diary posts and collection cards | `js/content.js` |
| About text, page title, bottom credit line | `index.html` |
| Email address that letters go to | `MY_EMAIL` at the top of `js/main.js` |
| Colors and fonts (headings: Cormorant Garamond Italic, small text: Nunito) | `:root` at the top of `css/style.css` |
| Sky style (remove `sunset` from `<header class="hero sunset">` for the night sky) | `index.html` |
| Position and size of the objects on the moon | `data-angle` / `data-lift` in `index.html`, and `SIZE` / `MOBILE` at the top of `js/planet.js` |
| The moon itself (colors, craters, sparkles) | `draw()` in `js/planet.js` |
| Daydream lines at the start | `DREAMS` in `js/planet.js` |
| The moon village (houses, sky, trees, lanterns) | `houseSVG()` and `draw()` in `js/moonwalk.js` |

After changing CSS or JS, bump the `?v=` tag on the `<link>` and `<script>` lines in `index.html` so browsers load the new files instead of a cached copy.

## Assets

- `assets/raw/`: original artwork and backgrounds
- `assets/img/`: characters cut out on a transparent background (`duck-star.webp` on the homepage, `astro-me.webp` walking in the moon village, `duck-wand.webp` by the observatory, `me-blonde.png`)

## Preview locally

```bash
python3 -m http.server 8765 --directory ~/Developer/personal-website
```

Then open http://localhost:8765 in a browser.

## Publish

Push to `main`. GitHub Pages rebuilds the live site, usually within a minute or two.
