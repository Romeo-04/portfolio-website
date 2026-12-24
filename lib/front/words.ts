// ============================================================
// THE BIG WORDS
// ============================================================
// One word per scene, set letter by letter. Each letter is stretched to fill
// its box and grows taller away from the middle, and flies in and out from
// the picture in front of it. These are HTML letters behind the beans; the
// real headings are in the tickets.
// ============================================================

import { headerRoom, type Scene } from "@/lib/front/scenes";
import type { Point, View } from "@/lib/front/view";

const PROBE = 200;
const EASE_OUT = "cubic-bezier(.2,.8,.3,1)";

interface Letter {
  el: HTMLElement;
  /** -1 at the left end of the line, 1 at the right end */
  side: number;
  /** resting angle in degrees */
  tilt: number;
  centre: Point;
}
interface Word {
  el: HTMLElement;
  letters: Letter[];
}

export interface Words {
  /** Set every word again for a new screen size. */
  build(view: View, ticketTop: (id: string) => number | null): void;
  show(scene: number): void;
  leave(scene: number, from: Point): void;
  enter(scene: number, from: Point, delay?: number): void;
  /** Pull the letters towards `to`, by 0 to 1, while someone holds the cup down. */
  squeeze(scene: number, amount: number, to: Point): void;
  stop(): void;
}

export function createWords(parent: HTMLElement, scenes: readonly Scene[], font: string, { still }: { still: boolean }): Words {
  const g = document.createElement("canvas").getContext("2d")!;
  const glyphs = new Map<string, { left: number; width: number }>();
  let words: Word[] = [];
  let screen = 0;
  let current = -1;

  /** The ink of a letter at 200px: where it starts, and how wide it is. */
  function ink(letter: string) {
    let glyph = glyphs.get(letter);
    if (!glyph) {
      const m = g.measureText(letter);
      glyph = { left: m.actualBoundingBoxLeft, width: m.actualBoundingBoxLeft + m.actualBoundingBoxRight };
      glyphs.set(letter, glyph);
    }
    return glyph;
  }

  function setWord(scene: Scene, index: number, view: View, top: number | null): Word {
    const el = document.createElement("div");
    el.className = "word";
    el.style.color = scene.letters;
    const height = g.measureText("H");
    const cap = height.actualBoundingBoxAscent / PROBE;
    const ascent = height.fontBoundingBoxAscent / PROBE;
    const descent = height.fontBoundingBoxDescent / PROBE;
    const lines = view.phone ? scene.phoneBoxes : [scene.box];
    const all = [...scene.word];
    const perLine = all.length / lines.length;
    const letters: Letter[] = [];

    lines.forEach((line, row) => {
      const chars = all.slice(row * perLine, (row + 1) * perLine);
      const gap = view.phone ? (row === lines.length - 1 ? scene.phoneGap : undefined) : scene.gap;
      const x0 = (line.x / 100) * view.width;
      const y0 = (line.y / 100) * view.pin + (view.phone ? headerRoom(view.pin) : 0);
      const w = (line.w / 100) * view.width;
      const room = top === null ? Infinity : top - y0 + view.pin * 0.025;
      const h = Math.min((line.h / 100) * view.pin, room);
      const gapWidth = gap ? (gap.width / 100) * view.width : 0;
      const space = w * 0.008;
      const scale = (w - gapWidth - space * (chars.length - 1)) / chars.reduce((sum, c) => sum + ink(c).width, 0);
      let x = x0;
      chars.forEach((char, i) => {
        if (gap && i === gap.after) x += gapWidth;
        const glyph = ink(char);
        const width = glyph.width * scale;
        const side = ((x + width / 2 - x0) / w) * 2 - 1;
        // An É is as tall as the others with its accent, so its body is a little smaller.
        const body = char === "É" ? 0.8 : 1;
        const full = h * (0.74 + 0.3 * Math.abs(side) ** 1.3);
        const tall = full * body;
        const y = y0 + (h - full) / 2 + (full - tall) + (((i * 37 + index * 11) % 7) - 3) * h * 0.008;
        const size = tall / cap;

        const holder = document.createElement("span");
        holder.style.cssText = `left:${x}px;top:${y}px;width:${width}px;height:${tall}px`;
        const letter = document.createElement("b");
        letter.textContent = char;
        letter.style.cssText =
          (scene.spill ? `-webkit-text-stroke:${(size * 0.052).toFixed(1)}px #220c04;paint-order:stroke fill;` : "") +
          `font-size:${size}px;line-height:${(ascent + descent) * size}px;top:${-(ascent - cap) * size}px;` +
          `transform:scaleX(${((width * PROBE) / (glyph.width * size)).toFixed(4)}) translateX(${((glyph.left * size) / PROBE).toFixed(1)}px)`;
        holder.append(letter);
        el.append(holder);
        const tilt = side * (view.phone ? 3 : 5) + (((i * 53 + index * 7) % 5) - 2) * 1.1;
        holder.style.transform = `rotate(${tilt}deg)`;
        letters.push({ el: holder, side, tilt, centre: { x: x + width / 2, y: y + tall / 2 } });
        x += width + space;
      });
    });
    return { el, letters };
  }

  /** A move of `distance` pixels straight away from `from`. */
  function away({ centre }: Letter, from: Point, distance: number) {
    const dx = centre.x - from.x;
    const dy = centre.y - from.y;
    const far = Math.hypot(dx, dy) || 1;
    return `translate(${(dx / far) * distance}px,${(dy / far) * distance}px)`;
  }

  return {
    build(view, ticketTop) {
      screen = view.width;
      g.font = `${PROBE}px ${font}`;
      parent.replaceChildren();
      words = scenes.map((scene, i) => setWord(scene, i, view, view.phone || !scene.aboveTicket ? null : ticketTop(scene.id)));
      parent.append(...words.map((w) => w.el));
    },
    show(scene) {
      current = scene;
      words.forEach((w, i) => w.el.classList.toggle("on", i === scene));
    },
    leave(scene, from) {
      const word = words[scene];
      if (!word) return;
      if (still) return word.el.classList.remove("on");
      for (const l of word.letters) {
        const end = `${away(l, from, screen * 0.9)} rotate(${l.tilt + (l.side < 0 ? -130 : 130)}deg) scale(1.5)`;
        l.el.animate([{ transform: `rotate(${l.tilt}deg)` }, { transform: end }], {
          duration: 430,
          easing: "cubic-bezier(.3,.1,.7,.5)",
          fill: "forwards",
        });
      }
      setTimeout(() => {
        if (current !== scene) word.el.classList.remove("on");
      }, 420);
    },
    enter(scene, from, delay = 170) {
      current = scene;
      const word = words[scene];
      if (!word) return;
      word.el.classList.add("on");
      if (still) return;
      for (const l of word.letters) {
        for (const running of l.el.getAnimations()) running.cancel();
        const start = `translate(${from.x - l.centre.x}px,${from.y - l.centre.y}px) rotate(${l.tilt * 14}deg) scale(.05)`;
        l.el.animate(
          [
            { transform: start, opacity: 0 },
            { transform: `${away(l, from, screen * 0.045)} rotate(${l.tilt * 1.9}deg) scale(1.16)`, opacity: 1, offset: 0.55 },
            { transform: `rotate(${l.tilt * 0.4}deg) scale(.965)`, opacity: 1, offset: 0.76 },
            { transform: `rotate(${l.tilt}deg)`, opacity: 1 },
          ],
          { duration: 640, delay: delay + Math.abs(l.side) * 90, easing: EASE_OUT, fill: "backwards" },
        );
      }
    },
    squeeze(scene, amount, to) {
      for (const l of words[scene]?.letters ?? []) {
        if (amount <= 0.01) {
          l.el.style.transform = `rotate(${l.tilt}deg)`;
          continue;
        }
        const dx = (to.x - l.centre.x) * amount * 0.2 + (Math.random() - 0.5) * amount * 14;
        const dy = (to.y - l.centre.y) * amount * 0.24 + (Math.random() - 0.5) * amount * 14;
        l.el.style.transform = `translate(${dx}px,${dy}px) rotate(${l.tilt * (1 - amount)}deg) scale(${1 - amount * 0.3})`;
      }
    },
    stop() {
      parent.replaceChildren();
      words = [];
    },
  };
}
