# Illustration guide

Every story beat owns one SVG illustration: `viewBox="0 0 900 820"`, width 100%, height 100%. It sits in the top ~55% of the frame; the text block lives below it.

## Composition rules

1. **Three depths, no more.** A far wash (mist/sky), a mid mass (the world), a near mass (the ground or the subject). Three layers of ink already read as a full landscape.
2. **One focal silhouette.** The castle, the figure, the blade. Everything else is wash or hairline.
3. **70% paper.** Leave the top and one side open. The eye needs silence around the subject.
4. **Diagonal energy.** Place the subject on one diagonal, the counterweight (moon, seal, branch) on the other.
5. **One red accent.** A seal-red dot, drop, thread or blade. It is the only warm colour.
6. **Wet edges, dry centres.** Washes have soft blurred edges; strokes have crisp dry-brush edges. Mixing both is what makes it read as ink rather than vector.
7. **Mist occludes.** When a shape gets complicated, hide its middle in a light wash.
8. **No faces, no fingers.** A head is a circle; a hand is a wedge. Gesture does the acting.

## Building blocks

| Element | How |
|---|---|
| Moon | `paperHi` disc + faint enso ring, top third |
| Mountains | 3 filled ridge paths, opacity 0.2 / 0.3 / 0.38, `ink-wash` filter |
| Castle | stacked trapezoids + curved-eave roofs + spire, one dark group |
| Torii | two pillars, two beams, a centre strut - 5 rects read instantly |
| Pagoda | 3 stacked eave roofs over a slender body |
| Temple | wide eave roof + body + a paper-coloured door gap |
| Grass | one compound path, 20-40 blades `M x y q dx -h/2 dx*2 -h` |
| Birds | three "m" strokes near the moon |
| Figure | head circle + robe mass + stance + one prop (blade, spear, scarf) |
| Blade | long tapered quad + guard bar + wrapped grip + pommel |
| Dragon | head silhouette + ribbon body + antler strokes + long whiskers |
| Splatter | 10-30 seeded droplets clustered on an impact point |
| Seal | square hanko, rotated, stamped (see design system) |

## Scene recipes

### Castle in the mountains (a dying clan)
```
moon disc + enso ring          (640, 190) r 104
far ridge wash                  y 560, opacity .2
mid ridge wash                  y 646, opacity .3
near ridge wash                 y 730, opacity .36
castle group                    translate(292 302): base 120x140, 3 roofs, spire
birds                           3 strokes near the moon
foreground grass               one compound path at y 806
```

### Lone shinobi (the protagonist)
```
enso behind                    (280, 330) r 158, opacity .22
ground shadow wash              (470, 716) rx 300 ry 48
figure silhouette               head (455,338), scarf to the left, torso, legs
katana                          grip (540,340) -> blade tip (754,122)
dust splat                      at the feet
```

### The heir (a child, a gift)
```
halo disc                       (450, 350) r 214
seated figure                   head r 40, robe to the floor, sleeves spread
red mark                        chest dot r 8 + soft glow r 34
red thread                      thin stroke from the chest off to the right
lotus strokes                   two short arcs at the base
```

### The usurper (storm and bow)
```
red wash behind the bolt        opacity .1
lightning                       zigzag dark w 13 + paperHi core w 4
castle small                    bottom right, opacity .55, scale .6
kneeling archer                 head, body mass, bow arc, string, arrow
```

### The cut (loss)
```
big slash                       filled tapered path, opacity .88
sleeve                          pale quad crossing the slash, rotated -12
splatter                        30 droplets at the intersection
single red drop                 circle r 7 + a drip stroke
fallen blade                    two strokes on the ground
```

### The craftsman (a second arm)
```
buddha in the mist              head disc + shoulder wash, opacity .12-.16
temple                          right side, eave roof + body + door gap
prosthetic arm                  outline strokes, joint circles, gear at the elbow
chisel + mallet                 two short strokes
```

### Resurrection (shadows die twice)
```
enso with a gap at the bottom   from 120, sweep 300
katana planted                  blade from the ground up, guard, grip
two shadows                    long strokes each side, opacity .18 / .14
rising droplets                three circles above the hilt
```

### The Mortal Blade
```
pagoda silhouette               low opacity, right
red wash                        rotated with the blade, opacity .17
blade                           red gradient quad, edge line, guard, wrapped grip
drips                           one red stroke + two dots
```

### The Divine Dragon
```
cloud washes                    3-4 blobs, opacity .08-.13
body ribbon                      thick S-curve filled shape
head                             snout + jaw + eye (paper dot) + antler strokes
whiskers                         two long thin curves from the snout
scales                           a few short arc ticks along the body
claw                             a limb stroke + three claw strokes
torii                            small, in the mist, bottom
petals                           drifting sakura ellipses
```

### The final duel
```
moon + enso                     top right
big cut                         tapered slash across the frame
spear                           long stroke + blade head
two figures                     one tall with the spear, one crouched with a blade
spark splat                     at the crossing, one dark one light
silvergrass                    compound blade path along the bottom
```

## Figure anatomy that reads

- **Head**: circle, 24-40 px. Slightly low, never centred - a forward lean reads as intent.
- **Robe/torso**: a tapered mass, wider at the hem. This is 80% of the figure.
- **Stance**: one long leg, one short, or both planted with a gap. A symmetrical figure reads as a doll.
- **Prop**: the blade/scarf/spear is what names the character. Draw it first, then build the body around it.
- **Ground**: always a wash shadow under the feet, or the figure floats.

## Kanji for chapters

Short, meaningful, correct. Examples used in the Sekiro explainer:

| Kanji | Reading | Meaning |
|---|---|---|
| 葦名 | ashina | Ashina (the clan/land) |
| 狼 | ookami | wolf |
| 神子 | miko | divine heir |
| 弦一郎 | gen'ichirou | Genichiro |
| 隻腕 | sekiwan | one arm |
| 仏師 | busshi | Buddhist sculptor |
| 甦 | yomigaeri | resurrect |
| 不死斬 | fushigiri | the Mortal Blade |
| 源の宮 | minamoto no miya | Fountainhead Palace |
| 剣聖 | kensei | sword saint |
| 忍 | shinobi | shinobi |
| 終 | owari | end |

Verify each one in a dictionary. When a name is uncertain, prefer the English in the kanji slot or a simpler word.
