import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { tutorCopy } from "@/data/front-page";

/** The width in the header of a WebP file, for a picture with transparency (VP8X) or without it (VP8). */
function webpWidth(file: string): number {
  const bytes = readFileSync(`public/front/tutor/${file}`);
  return bytes.toString("latin1", 12, 16) === "VP8X" ? bytes.readUIntLE(24, 3) + 1 : bytes.readUInt16LE(26) & 0x3fff;
}

it("has tutor photos that stay sharp on a screen with two pixels per point", () => {
  expect(webpWidth("portrait-1000.webp")).toBeGreaterThanOrEqual(2 * 400);
  for (const { file, size } of tutorCopy.photos) {
    expect(webpWidth(file), file).toBe(size[0]);
    expect(size[0], file).toBeGreaterThanOrEqual(2 * 330);
  }
});
