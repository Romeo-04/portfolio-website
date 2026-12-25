import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import FrontPage from "@/components/front/front-page";
import { tutorCopy } from "@/data/front-page";

/** The size in the header of a WebP file, for a picture with transparency (VP8X) or without it (VP8). */
function webpSize(file: string): [width: number, height: number] {
  const bytes = readFileSync(`public/front/tutor/${file}`);
  return bytes.toString("latin1", 12, 16) === "VP8X"
    ? [bytes.readUIntLE(24, 3) + 1, bytes.readUIntLE(27, 3) + 1]
    : [bytes.readUInt16LE(26) & 0x3fff, bytes.readUInt16LE(28) & 0x3fff];
}

it("shows each tutor photo at its real size, sharp on a screen with two pixels per point", () => {
  const html = renderToStaticMarkup(createElement(FrontPage, { repos: [], ticketFont: "" }));
  const photos = [...html.matchAll(/<img[^>]*%2Ffront%2Ftutor%2F([\w-]+\.webp)[^>]*>/g)];
  expect(photos).toHaveLength(tutorCopy.photos.length + 1);
  for (const [tag, file] of photos) {
    const [width, height] = webpSize(file);
    expect(tag, file).toContain(` width="${width}" height="${height}"`);
    const pointsWide = Number(/ sizes="[^"]*?(\d+)px"/.exec(tag)?.[1]);
    expect(width, file).toBeGreaterThanOrEqual(2 * pointsWide);
  }
});
