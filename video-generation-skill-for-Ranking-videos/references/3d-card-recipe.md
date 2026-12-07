# 3D Card Recipe

For ranking videos where the subjects should feel like physical objects arriving in space rather than flat cards. Same timeline, same audio, same data contract as the 2D cut - only the card is rendered in WebGL.

Stack: `@remotion/three` (`ThreeCanvas`) + `@react-three/fiber` + `three`. No `drei` needed.

## Architecture

```
src/videos/<name>3d/
  fonts.tsx      ensureFonts() promise + <Fonts/> with delayRender
  textures.ts    drawFront(ctx, item, img), drawBack(ctx), haloTexture()
  Card3D.tsx     useCardTexture hook, Dust, Halo, Rig (camera), Card, Beat (canvas + HTML overlay)
  Top5.tsx       Sequences using the same voTiming as the flat cut
```

One `ThreeCanvas` per beat inside its `Sequence`. The HTML overlay (score, meta, verdict, as-of) sits above the canvas in normal DOM, exactly as in the 2D version.

## Card face as a canvas texture

WebGL cannot render your typography directly, so draw the card face to a canvas and map it onto the mesh. This keeps the design system intact in 3D.

```tsx
const useCardTexture = (item: Item, face: "front" | "back") => {
  const [texture, setTexture] = useState<THREE.CanvasTexture | null>(null);
  const [handle] = useState(() => delayRender(`texture ${face}`));

  useEffect(() => {
    const run = async () => {
      await ensureFonts();                       // shared promise, resolved once
      const canvas = document.createElement("canvas");
      canvas.width = 1024; canvas.height = 1740;  // card aspect
      const ctx = canvas.getContext("2d");
      if (face === "front") drawFront(ctx, item, await loadImage(src));
      else drawBack(ctx);
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 8;
      setTexture(tex);
    };
    run().finally(() => continueRender(handle));  // always release the handle
  }, [item, face, handle]);

  return texture;
};
```

`ensureFonts()` must be a module-level cached promise that every consumer awaits. Calling `document.fonts.ready` instead races with the `FontFace.load()` calls and silently falls back to a default face.

## Geometry and materials

```tsx
<mesh material={materials}>
  <boxGeometry args={[2.2, 3.74, 0.05]} />
</mesh>
```

BoxGeometry material order is `[+x, -x, +y, -y, +z, -z]` - index 4 is the front face, 5 the back. Use one gold `MeshStandardMaterial` for the four edges, the face map on 4, the back map on 5.

```tsx
const edge = new THREE.MeshStandardMaterial({ color: "#8A6E1F", metalness: 0.7, roughness: 0.42 });
const face = new THREE.MeshStandardMaterial({ map: front, roughness: 0.55, metalness: 0.18,
  emissive: new THREE.Color("#1A1030"), emissiveIntensity: 0.6 });
```

Dispose materials in a cleanup effect. Keep the shader variant stable - see pitfalls.

## Motion: the mystery turn

Drive transforms from `useCurrentFrame()`, never `useFrame()`:

```tsx
const settle = interpolate(frame, [0, frames * 0.34], [0, 1], {
  extrapolateRight: "clamp", easing: Easing.out(Easing.cubic),
});
const spin = interpolate(frame, [0, frames * 0.34], [0, 1], {
  extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic),
});
const t = (frame / fps) * 0.6;

const rotY = Math.PI * 1.02 * (1 - spin) + 0.12 * spin + Math.sin(t) * 0.03 * settle;
const rotX = 0.05 + Math.sin(t * 0.8) * 0.02 * settle;
const posY = -0.45 + 1.15 * settle + Math.sin(t * 0.9) * 0.03 * settle;
const posZ = -6 + 6 * settle;
```

Starts showing the **back** at `rotY = π`, turns through edge-on to face the viewer. The float terms are multiplied by `settle` so there is no jump when the entrance ends.

Camera: mutate the default camera in a child of the canvas.

```tsx
const { camera } = useThree();
camera.position.set(0, 0.45, z);
camera.lookAt(0, 0.62, 0);
```

A slow dolly from `z 11.2` to `10.5` (closer for the reveal) adds parallax without cutting the card.

## Lighting and atmosphere

With three r155+ light units are physical, so point lights need double-digit intensities at this scale.

```tsx
<fog attach="fog" args={["#0A0616", 8, 20]} />
<ambientLight intensity={0.5} color="#8A7AB8" />
<directionalLight position={[3.5, 6, 5]} intensity={2.6} color="#FFE7B0" />
<pointLight position={[2.5, 1.5, 4]} intensity={10} color="#FFE7B0" distance={14} decay={2} />
<pointLight position={[-3.5, -1.5, 3]} intensity={14} color="#6A4CFF" distance={16} decay={2} />
<pointLight position={[0, 0.6, -3.5]} intensity={22} color="#D4AF37" distance={18} decay={2} />
```

- **Halo:** a plane with a radial-gradient canvas texture, `AdditiveBlending`, `depthWrite={false}`, scaled large behind the card.
- **Dust:** one `<points>` with ~200 seeded positions, `sizeAttenuation`, additive, slowly rotated by frame. Seed the positions at module scope so every render matches.

## Pitfalls (all hit in production)

1. **Additive overlay plane over a textured standard material broke shader linking.** Symptom: `TypeError: Cannot read properties of null (reading 'trim')` at `gl.getProgramInfoLog(...).trim()` in three. Isolate by disabling scene objects one at a time and rendering a still after each change. The fix was to drop the overlay and brighten with lights.
2. **Never let a material change shader variant mid-render.** If `map` goes from `undefined` to a texture, three recompiles the program. Gate the mesh on the textures being ready:
   ```tsx
   if (!front || !back) return null;
   ```
   The halo and dust keep the frame from being empty, and `delayRender` holds the capture until the textures resolve.
3. **WebGL is flaky in headless Chrome.** Renders can intermittently fail with shader-compile errors or a broken pipe. Render with:
   ```bash
   npx remotion render <id> out.mp4 --concurrency 1 --timeout 150000
   ```
   A still that fails once often succeeds on retry; a full render should be retried before concluding the scene is broken.
4. **Keep textures power-of-two width** (1024) even though WebGL2 allows NPOT - it avoids mipmap warnings and uploads faster.
5. **Reuse the flat cut's `voTiming`** so the 3D version is frame-identical to the 2D one and the mastered audio can be muxed without re-mixing.

## Verification

Same as the 2D pipeline: stills at each card midpoint, `blackdetect` on the final file, `ebur128` for loudness, and a `ffprobe` check for `yuv420p`.
