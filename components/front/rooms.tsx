// ============================================================
// THE ROOMS
// ============================================================
// Everything below the stage: the other awards, the roast log, the rest of
// the projects, the barista, the skills and the way to order. All of it is
// plain HTML; lib/front/rooms.ts only makes it arrive with a bang.
// ============================================================

import Image from "next/image";
import Link from "next/link";
import { Fragment } from "react";
import { Bang, CutoutPaper, Drip, Gauge, Rows, Wave, curly, inkOn, vars } from "@/components/front/pieces";
import { champions } from "@/components/front/stage";
import { PAPERS, baristaFacts, roastLines, tierNotes, type Paper } from "@/data/front-page";
import {
  aboutData,
  achievementsData,
  certificationsData,
  experienceData,
  personalInfo,
  projectsData,
  skillsData,
  tierLabels,
  type Achievement,
  type Certification,
  type Experience,
  type Project,
  type SkillTier,
} from "@/data/portfolio";
import { cutoutPath, scallop } from "@/lib/front/shapes";
import { capital, inWords, orderStickers, stickerFor } from "@/lib/front/stickers";

const external = { target: "_blank", rel: "noopener noreferrer" } as const;
const aim = aboutData.currently.aimingFor.replace("&", "and");
/** "Romeo-04" from "https://github.com/Romeo-04". */
const handle = (url: string) => new URL(url).pathname.split("/").filter(Boolean).at(-1);

// ---------- Loyalty card: every other award is a stamp ----------------------

const STAMP_PAPERS: readonly Paper[] = ["red", "ube", "honey", "pandan", "berry", "roast", "caramel"];
const STAMP_TILTS = [-7, 4, -3, 8, -5, 6];

function Stamp({ award, index }: { award: Achievement; index: number }) {
  const n = STAMP_PAPERS.length;
  const paper = STAMP_PAPERS[(index * 3 + Math.floor(index / n)) % n];
  const style = vars({ "--t": inkOn(paper), "--r": `${STAMP_TILTS[index % STAMP_TILTS.length]}deg`, "--d": index % 8 });
  return (
    <li className="pop" style={style}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <path fill={PAPERS[paper][0]} d={scallop(18, 46, 3.4)} />
        <circle cx="50" cy="50" r="39.5" fill="none" stroke={inkOn(paper)} strokeWidth="1" strokeDasharray="3 2.4" />
      </svg>
      <b>
        {curly(award.title)}
        {award.event && `, ${award.event}`}
      </b>
      <span>{award.year.replace("A.Y. ", "")}</span>
    </li>
  );
}

function Loyalty() {
  const awards = achievementsData.filter((a) => !champions.includes(a));
  return (
    <section className="room" id="loyalty">
      <Drip color="#ff7fa8" seed={11} />
      <Bang lines={[capital(inWords(awards.length)), "more stamps"]} />
      <p>The rest of the wall of fame, from hackathons to the dean’s list.</p>
      <ul className="stamps">
        {awards.map((award, i) => (
          <Stamp key={`${award.title} ${award.event}`} award={award} index={i} />
        ))}
      </ul>
    </section>
  );
}

// ---------- Roast log: each role is an order ticket on the rail -------------

/** How a ticket hangs: its lean, how far it swings, and its paper. */
const HANGS: readonly { lean: number; swing: number; paper: string }[] = [
  { lean: -2, swing: 1.3, paper: "#ffb81c" },
  { lean: 0.8, swing: 0.7, paper: "#fff1da" },
  { lean: -1.2, swing: 1, paper: "#ff7fa8" },
  { lean: 1.6, swing: 0.9, paper: "#fff1da" },
  { lean: -1.8, swing: 1.2, paper: "#ffe14d" },
];
const FIRST_RAIL = 3;

function OrderTicket({ role, index }: { role: Experience; index: number }) {
  const hang = HANGS[index % HANGS.length];
  const lines = roastLines[role.title] ?? role.description.map(curly);
  const place = index < FIRST_RAIL ? index : index - FIRST_RAIL;
  const style = vars({ "--r": `${hang.lean}deg`, "--w": hang.swing, "--d": place, "--p": hang.paper });
  return (
    <li className="hang" style={style}>
      <h3>{role.title}</h3>
      <p className="at">
        {role.organization}
        <br />
        {role.period}
      </p>
      {lines.length === 1 ? (
        <p>{lines[0]}</p>
      ) : (
        <ul>
          {lines.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      )}
    </li>
  );
}

function Roast() {
  return (
    <section className="room" id="roast">
      <Drip color="#fff1da" seed={23} />
      <Bang lines={["Roast log"]} />
      <ol className="rail r1">
        {experienceData.slice(0, FIRST_RAIL).map((role, i) => (
          <OrderTicket key={role.title} role={role} index={i} />
        ))}
      </ol>
      <ol className="rail r2" start={FIRST_RAIL + 1}>
        {experienceData.slice(FIRST_RAIL).map((role, i) => (
          <OrderTicket key={role.title} role={role} index={FIRST_RAIL + i} />
        ))}
      </ol>
    </section>
  );
}

// ---------- Specials: every other project is a sticker that peels off -------

const STICKER_TILTS = [-8, 5, -3, 7, -6, 2, 8, -5, 4];

function Sticker({ project, index, isRepo }: { project: Project; index: number; isRepo: boolean }) {
  const copy = stickerFor(project, index);
  const style = vars({ "--t": inkOn(copy.paper), "--r": `${STICKER_TILTS[index % STICKER_TILTS.length]}deg`, "--d": index % 6 });
  const name = copy.name ?? project.title;
  return (
    <li className="sticker pop" style={style}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path
          d={cutoutPath(copy.shape, 31 + index)}
          fill={PAPERS[copy.paper][0]}
          stroke="#fff8ea"
          strokeWidth="11"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
          paintOrder="stroke"
        />
      </svg>
      <h3>{name}</h3>
      <p>{copy.line}</p>
      <div>
        <a
          href={isRepo ? project.repoUrl : `/walk-in#${project.slug}`}
          data-project={project.slug}
          aria-label={`Recipe: more about ${project.title}`}
        >
          Recipe
        </a>
      </div>
    </li>
  );
}

function Specials({ repos }: { repos: readonly Project[] }) {
  const projects = orderStickers([...projectsData.filter((p) => !p.featured), ...repos]);
  return (
    <section className="room" id="specials">
      <Drip color="#2a0f06" seed={57} />
      <Bang lines={["Fresh from", "the oven"]} />
      <p>
        {capital(inWords(projects.length))} more projects. <span className="mouse">They peel off, so drag them around.</span>
      </p>
      <ul className="stickers">
        {projects.map((project, i) => (
          <Sticker key={project.slug} project={project} index={i} isRepo={repos.includes(project)} />
        ))}
      </ul>
    </section>
  );
}

// ---------- Barista ---------------------------------------------------------

const FACT_TILTS = [-8, 5, -4];

function Barista() {
  const [firstLine] = aboutData.bio[0].split(/(?<=\.) /);
  return (
    <section className="room" id="barista">
      <Drip color="#ffb81c" seed={91} />
      <div className="badge">
        <div>
          <Image src="/front/portrait.webp" width={600} height={600} sizes="(max-width: 759px) 70vw, 370px" alt={personalInfo.name} />
          <b>{personalInfo.name}</b>
          <span>
            {personalInfo.role}
            <br />
            {personalInfo.program}, {personalInfo.school}
          </span>
        </div>
      </div>
      <div className="txt">
        <Bang lines={["Meet the", "barista"]} />
        <p>{curly(firstLine)}</p>
        <p>I’m aiming for {aim}.</p>
        <ul className="facts">
          {baristaFacts.map((fact, i) => (
            <li key={fact.big} className="pop" style={vars({ "--t": inkOn(fact.paper), "--r": `${FACT_TILTS[i]}deg`, "--d": i * 3 })}>
              <CutoutPaper shape={fact.shape} paper={fact.paper} seed={71 + i} />
              <b>{fact.big}</b>
              <span>{fact.small}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

// ---------- Ingredients: three layers, the darkest at the bottom ------------

const LAYERS: readonly { tier: SkillTier; className: string; color?: string }[] = [
  { tier: "experimental", className: "l1" },
  { tier: "seasonal", className: "l2", color: "#ff8a1f" },
  { tier: "house", className: "l3", color: "#2a0f06" },
];

function Certificate({ certificate: c }: { certificate: Certification }) {
  return (
    <li>
      <b>{c.credentialUrl ? <a href={c.credentialUrl} {...external}>{c.title}</a> : c.title}</b>
      <span>{[c.issuer, c.issued].filter(Boolean).join(", ")}</span>
    </li>
  );
}

function Ingredients() {
  return (
    <section className="room" id="ingredients">
      <Drip color="#5b2bc2" seed={131} />
      {LAYERS.map(({ tier, className, color }) => (
        <div key={tier} className={`layer ${className}`}>
          {color ? <Wave color={color} /> : <Bang lines={["Ingredients"]} />}
          <h3>
            {tierLabels[tier]}: {tierNotes[tier]}
          </h3>
          <ul>
            {skillsData.map((category) => (
              <Fragment key={category.title}>
                {category.skills
                  .filter((skill) => skill.tier === tier)
                  .map((skill) => (
                    <li key={skill.name}>{skill.name}</li>
                  ))}
              </Fragment>
            ))}
          </ul>
          {tier === "house" && (
            <>
              <h3 className="c">Certificates</h3>
              <ul className="certs">
                {certificationsData.map((c) => (
                  <Certificate key={c.title} certificate={c} />
                ))}
              </ul>
            </>
          )}
        </div>
      ))}
    </section>
  );
}

// ---------- Checkout --------------------------------------------------------

function Checkout() {
  return (
    <section id="checkout">
      <Drip color="#2a0f06" seed={173} />
      <Gauge />
      <div className="receipt">
        <div className="ticket">
          <h2>Let’s work together</h2>
          <p>Open to {aim}.</p>
          <Rows
            rows={[
              ["Email", <a key="email" href={`mailto:${personalInfo.email}`}>{personalInfo.email}</a>],
              ["LinkedIn", <a key="linkedin" href={personalInfo.linkedin} {...external}>{handle(personalInfo.linkedin)}</a>],
              ["GitHub", <a key="github" href={personalInfo.github} {...external}>{handle(personalInfo.github)}</a>],
              ["Résumé", <a key="resume" href={personalInfo.resumeUrl} {...external}>PDF</a>],
              ["3D café", <Link key="walk-in" href="/walk-in" prefetch={false}>Walk in</Link>],
            ]}
          />
          <p className="bye">Come again!</p>
        </div>
      </div>
    </section>
  );
}

export default function Rooms({ repos }: { repos: readonly Project[] }) {
  return (
    <>
      <Loyalty />
      <Roast />
      <Specials repos={repos} />
      <Barista />
      <Ingredients />
      <Checkout />
    </>
  );
}
