import sharp from "sharp";
import { describe, expect, it } from "vitest";

import { COVER_MAX_SIDE, optimizeCover } from "@/lib/games/optimize-cover";

function png(width: number, height: number) {
  return sharp({ create: { width, height, channels: 3, background: { r: 200, g: 40, b: 40 } } }).png().toBuffer();
}

describe("optimizeCover", () => {
  it("shrinks a big image to WebP, longest side 1000px, keeping its shape", async () => {
    const out = await optimizeCover(await png(1500, 2000));
    expect(out.ext).toBe("webp");
    expect((await sharp(out.bytes).metadata()).format).toBe("webp");
    expect(out.height).toBe(COVER_MAX_SIDE);
    expect(out.width).toBe(750);
  });

  it("never enlarges a small image", async () => {
    const out = await optimizeCover(await png(273, 364));
    expect([out.width, out.height]).toEqual([273, 364]);
  });

  it("follows the EXIF rotation of phone photos", async () => {
    // Stored landscape, flagged "rotate 90°": the saved cover is portrait.
    const sideways = await sharp(await png(400, 300)).jpeg().withMetadata({ orientation: 6 }).toBuffer();
    const out = await optimizeCover(sideways);
    expect([out.width, out.height]).toEqual([300, 400]);
  });

  it("rejects something that isn't an image", async () => {
    await expect(optimizeCover(Buffer.from("not an image"))).rejects.toThrow();
  });
});
