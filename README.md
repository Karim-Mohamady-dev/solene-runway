# Solène Runway

An original rebuild of the "A Fashion Runway" reel by SmartDuke Technologies
(`studio.smartduke.com/demo/solene-runway`, reel: https://www.facebook.com/reel/1495865649106954).

## What the reel shows (frame-by-frame source)

A draggable fashion runway: models in yellow / light blue outfits walk toward the
camera as the viewer drags; "Tap a piece / Shop the look"; "Add the look $525".

## What this build is

- **Original code, written from the reel frames.** No source code, photos, or
  brand assets from SmartDuke / studio.smartduke.com were copied. Every figure
  is a hand-drawn inline SVG, every colour and line of code was written here.
- Light editorial style: cream/white, black text, elegant serif (Fraunces).
- Draggable runway (pointer events — mouse + touch — plus scroll wheel, arrow
  keys, arrow buttons, and a range slider). Six SVG models walk toward the
  camera as you drag; scale and opacity change with progress, and a
  "Look X of 6" counter and progress bar update live.
- Tap a model / piece to open a detail modal: look name, 3 pieces, size picker,
  and "Add the look" with its own demo price ($525, $480, $610, $560, $495, $640).
- Lookbook grid with all six looks, bag drawer with quantities / subtotal /
  remove, validated demo checkout with a demo order confirmation (no payment).
- Bilingual EN/AR with full RTL, language saved to localStorage, bag persisted
  in localStorage. Newsletter signup with email validation.
- Demo data is clearly labelled throughout; no real orders.

## Stack

React + TypeScript + Vite + Tailwind v4. Phosphor icons.

## Run

```bash
npm install
npm run build
npm run dev
```
