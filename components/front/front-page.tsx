// ============================================================
// FRONT PAGE
// ============================================================
// The café, blown up: a stage where the coffee beans form every project, and
// the rest of the portfolio below it. All content is in the HTML. FrontMotion
// adds the beans, the colours and the explosions once the page has loaded.
// ============================================================

import "./front.css";
import Image from "next/image";
import Link from "next/link";
import FrontMotion from "@/components/front/front-motion";
import { BeanMark, Slipper } from "@/components/front/pieces";
import Rooms from "@/components/front/rooms";
import Stage from "@/components/front/stage";
import { stops } from "@/data/front-page";
import { personalInfo, type Project } from "@/data/portfolio";
import { EXPO_CODE } from "@/lib/front/pictures";

const resume = (
  <a href={personalInfo.resumeUrl} target="_blank" rel="noopener noreferrer">
    Résumé
  </a>
);
const walkIn = (
  <Link href="/walk-in" prefetch={false}>
    3D café
  </Link>
);

function Header() {
  return (
    <header className="top-bar">
      <a className="logo" href="#top">
        Jhez Café
      </a>
      <nav className="links" aria-label="Main">
        <a href="#epilag">Signature drinks</a>
        <a href="#roast">Roast log</a>
        <a href="#specials">Specials</a>
        <a href="#barista">Barista</a>
        {walkIn}
        {resume}
        <a href="#checkout">Checkout</a>
      </nav>
      <details className="fold">
        <summary>Menu</summary>
        <div>
          <a href="#epilag">Signature drinks</a>
          <a href="#wall">Wall of fame</a>
          <a href="#roast">Roast log</a>
          <a href="#specials">Specials</a>
          <a href="#barista">Barista</a>
          <a href="#ingredients">Ingredients</a>
          {walkIn}
          {resume}
          <a href="#checkout">Checkout</a>
        </div>
      </details>
    </header>
  );
}

/** One stamp per stop, down the right edge. */
function StampCard() {
  return (
    <nav className="stamp-card" aria-label="Loyalty card: one stamp per stop">
      {stops.map(([id, name]) => (
        <a key={id} href={`#${id}`} aria-label={name}>
          <BeanMark />
          <span aria-hidden="true">{name}</span>
        </a>
      ))}
    </nav>
  );
}

/** The CS Expo code, printed under the beans so that a real phone can read it. */
function CodeCard() {
  const n = EXPO_CODE.length;
  const cells = EXPO_CODE.flatMap((row, y) => [...row].map((cell, x) => (cell === "#" ? `M${x} ${y}h1v1h-1z` : "")));
  return (
    <div className="code-card" aria-hidden="true">
      <svg viewBox={`0 0 ${n} ${n}`} shapeRendering="crispEdges">
        <path fill="#2a0f06" d={cells.join("")} />
      </svg>
    </div>
  );
}

export default function FrontPage({ repos, ticketFont }: { repos: Project[]; ticketFont: string }) {
  return (
    <>
      <div className={`fp ${ticketFont}`}>
        <a className="skip" href="#epilag">
          Skip to the projects
        </a>
        <canvas className="flood" aria-hidden="true" />
        <div className="words" aria-hidden="true" />
        <CodeCard />
        <canvas className="beans" aria-hidden="true" />
        <div className="laser" aria-hidden="true" />
        <Slipper />
        <div className="pak" aria-hidden="true">
          PAK!
        </div>
        <Image className="award" src="/front/sampaguita.svg" width={200} height={200} alt="" />
        <Header />
        <StampCard />
        <main>
          <Stage />
          <Rooms repos={repos} />
        </main>
      </div>
      <FrontMotion repos={repos} />
    </>
  );
}
