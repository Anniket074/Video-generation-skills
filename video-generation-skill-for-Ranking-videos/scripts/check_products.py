#!/usr/bin/env python3
"""Validate a Top-N buyer's-guide products.json before rendering.

Exit 0 = safe to render. Exit 1 = fix the data first.

Usage:
    python check_products.py products.json --n 7 --budget 30000 --public public/
"""

import argparse
import json
import os
import sys
from datetime import date

REQUIRED_TOP = ["category", "budget", "currency", "asOf", "region", "angle", "specLabels", "products"]
REQUIRED_PRODUCT = ["rank", "name", "price", "image", "specs", "verdict", "sources"]
MAX_NAME = 40
MAX_VERDICT = 60


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("json", help="path to products.json")
    ap.add_argument("--n", type=int, default=7, help="expected number of products")
    ap.add_argument("--budget", type=float, default=None, help="maximum price")
    ap.add_argument("--public", default=None, help="folder that image paths are relative to")
    args = ap.parse_args()

    try:
        with open(args.json, encoding="utf-8") as f:
            data = json.load(f)
    except FileNotFoundError:
        print("FAIL  file not found: %s" % args.json)
        return 1
    except json.JSONDecodeError as e:
        print("FAIL  invalid JSON: %s" % e)
        return 1

    errors, warns = [], []
    err, warn = errors.append, warns.append

    # ---- top level -------------------------------------------------
    for key in REQUIRED_TOP:
        if key not in data:
            err("missing top-level field: %s" % key)
    if errors:
        return report(errors, warns)

    try:
        checked = date.fromisoformat(data["asOf"])
        if checked > date.today():
            warn("asOf is in the future: %s" % data["asOf"])
    except ValueError:
        err("asOf is not an ISO date (YYYY-MM-DD): %r" % data["asOf"])

    labels = data["specLabels"]
    if not isinstance(labels, list) or len(labels) != 3:
        err("specLabels must contain exactly 3 labels, got %r" % (labels,))

    budget = args.budget if args.budget is not None else data["budget"]
    products = data["products"]

    # ---- count -----------------------------------------------------
    if len(products) != args.n:
        err("expected %d products, found %d" % (args.n, len(products)))

    # ---- ranks -----------------------------------------------------
    ranks = [p.get("rank") for p in products]
    if len(set(ranks)) != len(ranks):
        err("duplicate ranks: %s" % ranks)
    expected = set(range(1, len(products) + 1))
    if set(ranks) != expected:
        err("ranks must be 1..%d, got %s" % (len(products), sorted(ranks)))
    if products and ranks != sorted(ranks):
        warn("products are not stored in rank order (1 first)")

    # ---- per product ----------------------------------------------
    for i, p in enumerate(products):
        tag = "product[%d] %s" % (i, p.get("name", "?"))
        for key in REQUIRED_PRODUCT:
            if key not in p:
                err("%s: missing field %s" % (tag, key))
        if any(k not in p for k in REQUIRED_PRODUCT):
            continue

        name = p["name"]
        if not isinstance(name, str) or not name.strip():
            err("%s: name is empty" % tag)
        elif len(name) > MAX_NAME:
            warn("%s: name is %d chars (max %d)" % (tag, len(name), MAX_NAME))

        price = p["price"]
        if not isinstance(price, (int, float)) or price <= 0:
            err("%s: price must be a positive number" % tag)
        elif price > budget:
            err("%s: price %s exceeds budget %s" % (tag, price, budget))

        verdict = p["verdict"]
        if not isinstance(verdict, str) or not verdict.strip():
            err("%s: verdict is empty" % tag)
        elif len(verdict) > MAX_VERDICT:
            err("%s: verdict is %d chars (max %d)" % (tag, len(verdict), MAX_VERDICT))

        sources = p["sources"]
        if not isinstance(sources, list) or not sources:
            err("%s: sources must be a non-empty list" % tag)
        else:
            for s in sources:
                if not isinstance(s, str) or not s.startswith(("http://", "https://")):
                    err("%s: source is not a URL: %r" % (tag, s))

        specs = p["specs"]
        if not isinstance(specs, list) or len(specs) != 3:
            err("%s: specs must contain exactly 3 entries" % tag)
        else:
            for j, s in enumerate(specs):
                if s.get("label") != labels[j]:
                    err("%s: spec[%d] label %r != specLabels[%d] %r"
                        % (tag, j, s.get("label"), j, labels[j]))
                if not s.get("value"):
                    err("%s: spec[%d] value is empty" % (tag, j))
                score = s.get("score")
                if not isinstance(score, int) or not 0 <= score <= 100:
                    err("%s: spec[%d] score must be an int 0..100, got %r"
                        % (tag, j, score))

        if args.public:
            img = p["image"].replace("\\", "/")
            path = os.path.join(args.public, img)
            if not os.path.isfile(path):
                err("%s: image not found: %s" % (tag, path))
            elif not img.lower().endswith(".png"):
                warn("%s: image is not a PNG (transparency expected): %s" % (tag, img))

    # ---- flat-score warning ---------------------------------------
    valid = [p for p in products if isinstance(p.get("specs"), list) and len(p["specs"]) == 3]
    if len(valid) == len(products) and valid:
        for j in range(3):
            scores = [p["specs"][j].get("score") for p in valid]
            if len(set(scores)) == 1:
                warn("spec[%d] '%s' has identical scores across all products; bars carry no information"
                     % (j, labels[j]))

    return report(errors, warns)


def report(errors, warns) -> int:
    for w in warns:
        print("WARN  %s" % w)
    for e in errors:
        print("FAIL  %s" % e)
    if errors:
        print("\nRESULT: INVALID - %d error(s), %d warning(s)" % (len(errors), len(warns)))
        return 1
    print("RESULT: PASS - 0 errors, %d warning(s)" % len(warns))
    return 0


if __name__ == "__main__":
    sys.exit(main())
