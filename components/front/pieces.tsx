// ============================================================
// FRONT PAGE PIECES
// ============================================================
// Small drawings and text shapes that the stage and the rooms share. They
// render on the server and do nothing on their own.
// ============================================================

import type { CSSProperties, ReactNode } from "react";
import { PAPERS, type Paper } from "@/data/front-page";
import { cutoutPath, dripPath, letterPose, type Cutout } from "@/lib/front/shapes";

/** Inline CSS variables, which React's style type does not know. */
export const vars = (values: Record<`--${string}`, string | number>) => values as CSSProperties;

/** Data files use straight apostrophes; the page sets the typographic one. */
export const curly = (text: string) => text.replace(/'/g, "’");

/** Paint running down from the room above, in that room's colour. */
export function Drip({ color, seed }: { color: string; seed: number }) {
  return (
    <svg className="drip" viewBox="0 0 1440 190" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
      <path fill={color} d={dripPath(seed)} />
    </svg>
  );
}

/** The moving surface of one layer of the drink. */
export function Wave({ color }: { color: string }) {
  return (
    <svg className="wave" style={vars({ "--c": color })} viewBox="0 0 2880 60" preserveAspectRatio="none" aria-hidden="true">
      <path
        fill="currentColor"
        d="M0 60V30Q180 -14 360 30T720 30T1080 30T1440 30T1800 30T2160 30T2520 30T2880 30V60Z"
      />
    </svg>
  );
}

export function BeanMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <ellipse cx="12" cy="12" rx="7.6" ry="11" fill="currentColor" />
      <path d="M12.6 1.6C8.6 7 16 14 11.4 22.4" fill="none" stroke="#fff1da" strokeWidth="2.1" strokeLinecap="round" />
    </svg>
  );
}

/** The pressure gauge: hold it to brew, let go and the cup erupts. */
export function Gauge() {
  return (
    <button className="gauge" type="button" aria-label="Hold to brew, let go to erupt">
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="45" fill="none" stroke="#fff1da" strokeWidth="3" />
        <path d="M19.7 67.5A35 35 0 0 1 32.5 19.7" fill="none" stroke="#12a862" strokeWidth="8" />
        <path d="M34.5 18.6A35 35 0 0 1 65.5 18.6" fill="none" stroke="#ffb81c" strokeWidth="8" />
        <path d="M67.5 19.7A35 35 0 0 1 80.3 67.5" fill="none" stroke="#f5330f" strokeWidth="8" />
        <g className="needle">
          <path d="M46.6 54L50 21L53.4 54Z" fill="#fff1da" />
        </g>
        <circle cx="50" cy="50" r="6.5" fill="#f5330f" />
      </svg>
      <b className="b1">Hold to brew</b>
      <b className="b2">Let go!</b>
    </button>
  );
}

/** A room's title, with its letters stretched away from the middle like the big words on the stage. */
export function Bang({ lines, lang }: { lines: readonly string[]; lang?: string }) {
  return (
    <h2 className="bang" lang={lang}>
      <span className="vh">{lines.join(" ")}</span>
      {lines.map((line, row) => (
        <span key={line} className="ln" aria-hidden="true">
          {line.split(" ").map((word, w, all) => (
            <BangWord key={w} word={word} start={all.slice(0, w).join(" ").length + (w ? 1 : 0)} length={line.length} row={row} />
          ))}
        </span>
      ))}
    </h2>
  );
}

function BangWord({ word, start, length, row }: { word: string; start: number; length: number; row: number }) {
  return (
    <>
      {start > 0 && " "}
      <span className="wd">
        {[...word].map((letter, i) => {
          const pose = letterPose(start + i, length, row);
          const style = vars({
            "--u": pose.side.toFixed(2),
            "--y": pose.drop,
            "--sy": pose.stretch.toFixed(2),
            "--a": `${pose.tilt.toFixed(1)}deg`,
          });
          return (
            <b key={i} style={style}>
              {letter}
            </b>
          );
        })}
      </span>
    </>
  );
}

/** Receipt lines: a label, dots, a value. */
export function Rows({ rows, className = "" }: { rows: readonly (readonly [string, ReactNode])[]; className?: string }) {
  return (
    <dl className={`rows ${className}`.trim()}>
      {rows.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** A piece of coloured paper behind a badge. Its text colour comes from inkOn(). */
export function CutoutPaper({ shape, paper, seed }: { shape: Cutout; paper: Paper; seed: number }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <path d={cutoutPath(shape, seed)} fill={PAPERS[paper][0]} />
    </svg>
  );
}

/** The text colour that stays readable on a paper. */
export const inkOn = (paper: Paper) => PAPERS[paper][1];

/** The flip-flop that swats the mosquito. */
export function Slipper() {
  return (
    <svg className="slipper" viewBox="-10 0 320 640" aria-hidden="true">
      <path
        d="M160 26C250 26 296 104 290 206C286 286 258 336 262 416C266 516 246 624 160 626C74 624 54 516 58 416C60 336 34 286 30 206C25 104 70 26 160 26Z"
        fill="#0f3f9e"
      />
      <path
        d="M150 8C240 8 286 88 280 190C276 270 248 320 252 400C256 500 236 608 150 610C64 608 44 500 48 400C50 320 24 270 20 190C15 88 60 8 150 8Z"
        fill="#fff8ea"
      />
      <path
        d="M150 30C224 30 262 98 257 186C253 266 226 318 230 400C234 490 214 586 150 588C86 586 66 490 70 400C73 318 47 266 43 186C38 98 76 30 150 30Z"
        fill="none"
        stroke="#1f6fe5"
        strokeWidth="7"
      />
      <path
        d="M150 128C96 158 50 230 40 338M150 128C204 158 250 230 260 338"
        fill="none"
        stroke="#0f3f9e"
        strokeWidth="42"
        strokeLinecap="round"
      />
      <path
        d="M150 122C96 152 48 224 38 330M150 122C204 152 252 224 262 330"
        fill="none"
        stroke="#2b7dff"
        strokeWidth="34"
        strokeLinecap="round"
      />
      <circle cx="150" cy="122" r="22" fill="#2b7dff" />
    </svg>
  );
}
