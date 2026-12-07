import React, { useEffect, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";

/** Loads the Shippori Mincho serif (Latin + kanji) before the first frame renders. */
export const Fonts: React.FC = () => {
  const [handle] = useState(() => delayRender("Loading Shippori Mincho"));

  useEffect(() => {
    let settled = false;
    const finish = () => {
      if (!settled) {
        settled = true;
        continueRender(handle);
      }
    };

    Promise.all([
      new FontFace("Shippori Mincho", `url(${staticFile("fonts/ShipporiMincho-Regular.ttf")})`, {
        weight: "400",
      }).load(),
      new FontFace("Shippori Mincho", `url(${staticFile("fonts/ShipporiMincho-Bold.ttf")})`, {
        weight: "700",
      }).load(),
    ])
      .then((faces) => {
        faces.forEach((f) => document.fonts.add(f));
        finish();
      })
      .catch(finish);

    return finish;
  }, [handle]);

  return null;
};
