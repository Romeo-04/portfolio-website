import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { projectsData } from "@/data/portfolio";
import { STAMP_LOGOS } from "@/data/stamp-logos";
import { codeForm, honeycomb, spriteForm, toRgb } from "@/lib/front/beans/forms";
import { movedTo } from "@/lib/front/old-links";
import { EXPO_CODE, MOSQUITO } from "@/lib/front/pictures";
import { SCENES, isCup, phoneZone } from "@/lib/front/scenes";
import { CUTOUTS, cutoutPath, dripPath } from "@/lib/front/shapes";
import { STAMP_WORDS, STICKER_EDGE, placeLogo, spray } from "@/lib/front/stamps";
import { capital, inWords, orderStickers, shorten, stickerFor } from "@/lib/front/stickers";
import { STACKED, toScreen, toWorld, worldWidth, type View } from "@/lib/front/view";

const desktop: View = { width: 1440, height: 900, pin: 900, phone: false };
const phone: View = { width: 390, height: 844, pin: 760, phone: true };
const uprightTablet: View = { width: 820, height: 1180, pin: 1180, phone: true };

describe("old links", () => {
  it("sends stations and menu sections to the same content", () => {
    expect(movedTo("#brew-bar")).toBe("epilag");
    expect(movedTo("#menu-roast-log")).toBe("roast");
    expect(movedTo("#menu-find-us")).toBe("checkout");
  });

  it("sends a project to its scene or to the stickers", () => {
    const small = projectsData.find((p) => !p.featured)!.slug;
    expect(movedTo("#menu-kitako")).toBe("kitako");
    expect(movedTo(`#${small}`)).toBe("specials");
    expect(movedTo(`#menu-${small}`)).toBe("specials");
  });

  it("leaves current and unknown links alone", () => {
    for (const hash of ["", "#", "#kitako", "#checkout", "#nothing", "#constructor"]) expect(movedTo(hash)).toBeNull();
  });
});

describe("stickers", () => {
  it("cuts a long line at a word", () => {
    expect(shorten("Short enough.")).toBe("Short enough");
    const cut = shorten("One two three four", 10);
    expect(cut).toBe("One two…");
  });

  it("makes a sticker for a repo that has no copy", () => {
    const sticker = stickerFor({ slug: "repo-unknown", pitch: "Does a thing." }, 3);
    expect(sticker).toMatchObject({ line: "Does a thing" });
    expect(CUTOUTS).toContain(sticker.shape);
  });

  it("puts projects without copy last", () => {
    const order = orderStickers([{ slug: "repo-unknown" }, { slug: "trackhab" }, { slug: "cha-tsing" }]);
    expect(order.map((p) => p.slug)).toEqual(["cha-tsing", "trackhab", "repo-unknown"]);
  });

  it("counts in words up to twenty", () => {
    expect([inWords(3), inWords(20), inWords(21), capital(inWords(18))]).toEqual(["three", "twenty", "21", "Eighteen"]);
  });
});

describe("shapes", () => {
  it("draws the same shape on the server and in the browser", () => {
    for (const shape of CUTOUTS) expect(cutoutPath(shape, 7)).toBe(cutoutPath(shape, 7));
    expect(cutoutPath("splat", 7)).not.toBe(cutoutPath("splat", 8));
    expect(dripPath(5)).toBe(dripPath(5));
  });

  it("never draws a broken number", () => {
    for (const d of [...CUTOUTS.map((s) => cutoutPath(s, 9)), dripPath(9)]) expect(d).not.toMatch(/NaN|undefined|Infinity/);
  });
});

describe("stamps", () => {
  it("keeps every logo and its edge above the words, however it leans", () => {
    for (const [name, { size }] of Object.entries(STAMP_LOGOS)) {
      for (let lean = -12; lean <= 12; lean += 4) {
        const { left, top, width, height } = placeLogo(size, lean);
        expect(width / height, name).toBeCloseTo(size[0] / size[1], 1);
        const turn = (lean * Math.PI) / 180;
        const corners = [-1, 1].flatMap((x) => [-1, 1].map((y) => (x * width * Math.sin(turn) + y * height * Math.cos(turn)) / 2));
        expect(top + height / 2 + Math.max(...corners) + STICKER_EDGE, `${name} at ${lean}`).toBeLessThanOrEqual(STAMP_WORDS + 0.02);
        expect(left).toBeGreaterThan(10);
        expect(left + width).toBeLessThan(90);
      }
    }
  });

  it("throws the same drops every time, and none onto the year of the stamp above", () => {
    expect(spray(13, 7, 27)).toEqual(spray(13, 7, 27));
    for (let seed = 0; seed < 200; seed++) {
      for (const { x, y, r } of spray(seed, 7, 27)) {
        expect(y - r).toBeGreaterThan(-16);
        expect(y).toBeLessThan(27);
        expect(x - r).toBeGreaterThan(0);
        expect(x + r).toBeLessThan(100);
      }
    }
  });
});

describe("screen and world", () => {
  it("translates both ways", () => {
    for (const view of [desktop, phone]) {
      const world = toWorld(view, 100, 200);
      const back = toScreen(view, world.x, world.y);
      expect(back.x).toBeCloseTo(100);
      expect(back.y).toBeCloseTo(200);
    }
    expect(toScreen(desktop, 0, 0)).toEqual({ x: 720, y: 450 });
  });
});

describe("scenes", () => {
  it.each([
    ["phone", phone],
    ["upright tablet", uprightTablet],
  ])("keeps the picture on a %s between the title and the ticket", (_, view) => {
    const title = { x: 4, y: 10, w: 92, h: 15 };
    const ticket = 300;
    const zone = phoneZone(view, title, ticket);
    const top = toScreen(view, 0, zone.y + zone.h / 2).y;
    const bottom = toScreen(view, 0, zone.y - zone.h / 2).y;
    expect(top).toBeGreaterThan(0.25 * view.pin);
    expect(bottom).toBeLessThan(view.pin - ticket);
    expect(zone.h).toBeGreaterThan(1);
  });

  it("stacks the stage under the same condition in the styles and in the script", () => {
    expect(readFileSync("components/front/front.css", "utf8")).toContain(`@media ${STACKED} {`);
  });

  it("never gives a picture a negative height", () => {
    expect(phoneZone(phone, { x: 0, y: 40, w: 90, h: 30 }, 700).h).toBe(0);
  });

  it("keeps every desktop picture on the screen", () => {
    for (const scene of SCENES) {
      if (isCup(scene)) continue;
      const { x, y, h } = scene.place(desktop, () => ({ y: 0, h: 0, bottom: 0 }), scene.form);
      expect(Math.abs(x), scene.id).toBeLessThan(worldWidth(desktop) / 2);
      expect(Math.abs(y) + h / 2, scene.id).toBeLessThan(5);
    }
  });
});

describe("pictures into beans", () => {
  /** A 40 by 20 image with a solid red block on its left half. */
  const image = () => {
    const data = new Uint8ClampedArray(40 * 20 * 4);
    for (let y = 0; y < 20; y++) for (let x = 0; x < 20; x++) data.set([255, 0, 0, 255], (y * 40 + x) * 4);
    return data;
  };

  it("covers only the solid part of an image, with about as many beans as asked", () => {
    const form = honeycomb(image(), 40, 20, 100);
    expect(form.aspect).toBe(1);
    expect(form.points.length).toBeGreaterThan(80);
    expect(form.points.length).toBeLessThan(125);
    for (const p of form.points) {
      expect(Math.abs(p.x)).toBeLessThanOrEqual(0.51);
      expect(Math.abs(p.y)).toBeLessThanOrEqual(0.51);
      expect(p.color).toEqual([1, 0, 0]);
    }
  });

  it("makes nothing out of an empty image", () => {
    expect(honeycomb(new Uint8ClampedArray(4 * 4 * 4), 4, 4, 50).points).toEqual([]);
  });

  it("gives the mosquito two wing positions", () => {
    const { points } = spriteForm(MOSQUITO, 2);
    expect(points.length).toBeGreaterThan(400);
    expect(points.some((p) => p.frames![0] === null)).toBe(true);
    expect(points.some((p) => p.frames![1] === null)).toBe(true);
  });

  it("makes one block of beans for each dark square of the code", () => {
    const dark = EXPO_CODE.join("").replaceAll(".", "").length;
    expect(EXPO_CODE.every((row) => row.length === EXPO_CODE.length)).toBe(true);
    expect(codeForm(EXPO_CODE, 3).points).toHaveLength(dark * 9);
  });

  it("mixes colours in linear light", () => {
    expect(toRgb("#ffffff")).toEqual([1, 1, 1]);
    expect(toRgb("#808080")[0]).toBeCloseTo(0.2159, 3);
  });
});
