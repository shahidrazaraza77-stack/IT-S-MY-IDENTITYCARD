import { useEffect, useState } from "react";
import { TextureLoader, SRGBColorSpace } from "three";

export default function useSafeTexture(url, srgb = true) {
  const [texture, setTexture] = useState(null);

  useEffect(() => {
    if (!url) return undefined;
    let cancelled = false;
    let loaded = null;

    new TextureLoader().load(
      url,
      (tex) => {
        if (cancelled) {
          tex.dispose();
          return;
        }
        if (srgb) tex.colorSpace = SRGBColorSpace;
        tex.anisotropy = 8;
        loaded = tex;
        setTexture(tex);
      },
      undefined,
      () => console.warn(`[Texture] Could not load ${url}. Using fallback colour.`)
    );

    return () => {
      cancelled = true;
      if (loaded) loaded.dispose();
    };
  }, [url, srgb]);

  return texture;
}