# Data Contract — `products.json`

The video is a rendering of this file. Get the data right and the video is mostly correct; get it wrong and no amount of motion design saves it.

## Schema

```jsonc
{
  "category": "mobiles",              // plural noun, lowercase
  "budget": 30000,                    // number, same currency
  "currency": "INR",                  // ISO 4217
  "asOf": "2026-12-07",               // ISO date the prices were checked
  "region": "India",                  // market the prices apply to
  "angle": "value",                   // value | camera | battery | performance
  "specLabels": ["Battery", "Display", "Charging"],   // exactly 3, fixed for all products
  "products": [
    {
      "rank": 1,
      "name": "Nova X7 Pro",
      "price": 27499,
      "image": "products/nova-x7-pro.png",   // path inside public/
      "specs": [
        { "label": "Battery",  "value": "5500 mAh", "score": 92 },
        { "label": "Display",  "value": "120 Hz",   "score": 80 },
        { "label": "Charging", "value": "67 W",     "score": 64 }
      ],
      "verdict": "Longest battery here",
      "sources": [
        "https://example.com/nova-x7-pro-specs",
        "https://example.com/nova-x7-pro-price"
      ]
    }
  ]
}
```

## Rules

1. **`products.length` equals N.** Ranks are `1..N`, unique, no gaps.
2. **`price ≤ budget`** for every product. If it isn't, it doesn't belong in the video.
3. **`specs` has exactly 3 entries**, and `specs[i].label` equals `specLabels[i]` for every product. Same three labels everywhere, or the chips aren't comparable.
4. **`score` is 0–100 and pre-normalized**:
   ```
   score = round(100 * (value − min) / (max − min))   // across the set
   ```
   Compute it once when building the file. If all values are equal, use 50. Never compute scores inside the render — the recap and the cards must agree.
5. **`verdict` ≤ 60 characters**, one clause, present tense, no unsupported superlatives.
6. **`sources` is non-empty.** Every price and spec line needs a URL. If you can't source a field, delete the field rather than estimate it.
7. **`image` is a transparent PNG**, 2× the display size (≥ 1440 px wide), product centred, no background, no drop shadow baked in.
8. **`asOf` is the date you actually checked**, not the publish date.
9. **`angle`** decides which chip gets the accent bar on the recap. Pick one angle; a video that ranks on everything ranks on nothing.

## Sorting

`products` is stored in rank order (1 first) for readability, but the video counts **down** from N to 1. The renderer reverses the array; do not store it reversed.

## Naming

`name` is the market name, ≤ 28 characters where possible. Strip marketing suffixes only if they are noise ("5G" stays, "with 120W HyperCharge" goes).

## Images

- One file per product, slugified: `nova-x7-pro.png`.
- Trim to the product's bounding box, leave 4% padding.
- If you only have a JPEG on white: remove the background once, save as PNG, and keep the original next to it for provenance.
- Licence each image in `REPORT.md` (own photo, manufacturer press asset, or CC BY with credit).

## Validation

```bash
python scripts/check_products.py products.json --n 7 --budget 30000 --public public/
```

Exit code 0 = safe to render. Any non-zero exit prints the failing field and the reason. Do not render past a failure.

## Example

`assets/example-products.json` is a complete 7-item set. It uses **fictional product names on purpose** — copy the structure, never the numbers. Replace every value with a sourced one for the real category and date.
