// ============================================================
// THE TROPHIES
// ============================================================
// What a project won, on its order ticket: paper splats on the ticket's side
// on a wide screen, and a strip across the ticket everywhere else.
// ============================================================

import { CutoutPaper, inkOn, vars } from "@/components/front/pieces";
import type { StopCopy } from "@/data/front-page";

const TILTS = [-7, 5, -4];

export default function Trophies({ event, wins }: NonNullable<StopCopy["awards"]>) {
  return (
    <div className="trophies">
      <h3>{event}</h3>
      <ul>
        {wins.map(({ big, small, shape, paper }, i) => (
          <li
            key={small}
            className={big.length > 4 ? "long" : undefined}
            style={vars({ "--t": inkOn(paper), "--r": `${TILTS[i % TILTS.length]}deg`, "--d": i })}
          >
            <CutoutPaper shape={shape} paper={paper} seed={83 + i} />
            <b>{big}</b>
            <span>{small}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
