// ============================================================
// THE ROOMS
// ============================================================
// Everything below the stage: the other awards, the roast log, the tutor, the
// rest of the projects, the barista, the skills and the way to order. All of
// it is plain HTML; lib/front/rooms.ts only makes it arrive with a bang.
// ============================================================

import Image from "next/image";
import Link from "next/link";
import { Fragment, type CSSProperties } from "react";
import { Bang, CutoutPaper, Drip, Gauge, Rows, Wave, curly, inkOn, vars } from "@/components/front/pieces";
import { champions } from "@/components/front/stage";
import { PAPERS, baristaFacts, roastLines, tierNotes, tutorCopy, type Paper } from "@/data/front-page";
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
import { STAMP_LOGOS, type StampLogoName } from "@/data/stamp-logos";
import { cutoutPath, scallop } from "@/lib/front/shapes";
import { STAMP_RING, STICKER_EDGE, placeLogo, spray } from "@/lib/front/stamps";
import { capital, inWords, orderStickers, stickerFor } from "@/lib/front/stickers";

const external = { target: "_blank", rel: "noopener noreferrer" } as const;
const aim = aboutData.currently.aimingFor.replace("&", "and");
/** "Romeo-04" from "https://github.com/Romeo-04". */
const handle = (url: string) => new URL(url).pathname.split("/").filter(Boolean).at(-1);

// ---------- Loyalty card: every other award is a stamp ----------------------

/** The paper of each stamp, and the paper that splashes out of it. */
const STAMP_PAPERS: readonly (readonly [stamp: Paper, splash: Paper])[] = [
  ["red", "honey"],
  ["ube", "berry"],
  ["honey", "red"],
  ["pandan", "lemon"],
  ["berry", "ube"],
  ["roast", "caramel"],
  ["caramel", "ube"],
];
const STAMP_TILTS = [-7, 4, -3, 8, -5, 6];
const LOGO_LEANS = [5, -7, 6, -6, 8, -4, -5];
const SPLATS = [7, 38, 69, 100];

/** The lower half of a circle in the middle of a stamp, from left to right. */
const halfRing = (r: number) => `M${50 - r} 50A${r} ${r} 0 0 0 ${50 + r} 50`;

/** Every shape that the stamps share, drawn once: sixteen copies would make the page much heavier. */
function StampShapes() {
  return (
    <svg className="stamp-shapes" width="0" height="0" aria-hidden="true">
      <defs>
        <path id="stamp-paper" d={scallop(18, 46, 3.4)} />
        {/* The line that a year stands on. It is outside the ring, so the ring meets the middle of the digits. */}
        <path id="stamp-year" d={halfRing(STAMP_RING + 1.6)} />
        {SPLATS.map((seed, i) => (
          <path key={seed} id={`stamp-splat-${i}`} d={cutoutPath("splat", seed)} />
        ))}
        {Object.entries(STAMP_LOGOS).map(([name, { outline }]) => (
          <path key={name} id={`stamp-edge-${name}`} d={outline} strokeLinejoin="round" />
        ))}
      </defs>
    </svg>
  );
}

/** A logo cut out as a sticker, on the splash that throws it out of the stamp. */
function StampSticker({ name, splash, index }: { name: StampLogoName; splash: Paper; index: number }) {
  const { name: alt, size } = STAMP_LOGOS[name];
  const [w, h] = size;
  const lean = LOGO_LEANS[index % LOGO_LEANS.length];
  const { left, top, width, height } = placeLogo(size, lean);
  const middle = top + height / 2;
  const edge = (2 * STICKER_EDGE * w) / width;
  const place = { left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%`, "--lean": `${lean}deg` };
  return (
    <>
      <svg className="splash" viewBox="0 -30 100 82" aria-hidden="true">
        <g fill={PAPERS[splash][0]}>
          <use
            href={`#stamp-splat-${index % SPLATS.length}`}
            transform={`translate(50 ${middle.toFixed(2)}) rotate(${index * 47}) scale(0.72) translate(-50 -50)`}
          />
          {spray(index * 97 + 13, 7, middle).map(({ x, y, r }) => (
            <circle key={x} cx={x} cy={y} r={r} />
          ))}
        </g>
      </svg>
      <span className="decal" style={place as CSSProperties}>
        <svg viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
          <use href={`#stamp-edge-${name}`} fill={PAPERS.foam[0]} stroke={PAPERS.foam[0]} strokeWidth={edge.toFixed(2)} />
        </svg>
        <Image src={`/front/stamps/${name}.webp`} width={Math.round(w * 4.4)} height={Math.round(h * 4.4)} alt={alt} unoptimized />
      </span>
    </>
  );
}

/** Keeps a name with a hyphen, such as Start-A-Ton, on one line. */
const whole = (text: string) =>
  text.split(/(\S*-\S*)/).map((part, i) => (i % 2 ? <span key={i}>{part}</span> : part));

function Stamp({ award, index }: { award: Achievement; index: number }) {
  const year = award.year.replace("A.Y. ", "");
  const n = STAMP_PAPERS.length;
  const [paper, splash] = STAMP_PAPERS[(index * 3 + Math.floor(index / n)) % n];
  const style = vars({ "--p": PAPERS[paper][0], "--t": inkOn(paper), "--r": `${STAMP_TILTS[index % STAMP_TILTS.length]}deg`, "--d": index % 8 });
  return (
    <li className="pop" style={style}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <use href="#stamp-paper" fill={PAPERS[paper][0]} />
        <circle cx="50" cy="50" r={STAMP_RING} fill="none" stroke={inkOn(paper)} strokeWidth="1" strokeDasharray="3 2.4" />
      </svg>
      {award.logo && <StampSticker name={award.logo} splash={splash} index={index} />}
      <p>
        <b>
          {award.event && <span className="rank">{curly(award.title)}, </span>}
          {whole(award.event ?? curly(award.title))}
        </b>
      </p>
      <svg className="year" viewBox="0 0 100 100" style={vars({ "--n": year.length })}>
        <path d={halfRing(STAMP_RING)} />
        <text textAnchor="middle">
          <textPath href="#stamp-year" startOffset="50%">
            {year}
          </textPath>
        </text>
      </svg>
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
      <StampShapes />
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
const jobs = experienceData.filter((role) => role.title !== tutorCopy.role);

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
        {jobs.slice(0, FIRST_RAIL).map((role, i) => (
          <OrderTicket key={role.title} role={role} index={i} />
        ))}
      </ol>
      <ol className="rail r2" start={FIRST_RAIL + 1}>
        {jobs.slice(FIRST_RAIL).map((role, i) => (
          <OrderTicket key={role.title} role={role} index={FIRST_RAIL + i} />
        ))}
      </ol>
    </section>
  );
}

// ---------- Tutor: what a student says when it clicks ------------------------

const SNAP_TILTS = [4, -6];

function Tutor() {
  const { title, quote, years, photos } = tutorCopy;
  const role = experienceData.find((r) => r.title === tutorCopy.role)!;
  return (
    <section className="room" id="tutor">
      <Drip color="#2a0f06" seed={41} />
      <Bang lines={title} lang="fil" />
      <div className="lesson">
        <div className="say">
          <blockquote>
            {quote.before}
            <span lang="fil">{quote.filipino}</span>
            {quote.after}
          </blockquote>
          <div className="role">
            <p className="years pop" style={vars({ "--r": "-8deg" })}>
              <CutoutPaper shape="splat" paper="red" seed={69} />
              <b>{years}</b>
            </p>
            <div>
              <h3>{role.title}</h3>
              <p>
                {role.organization}
                <br />
                {role.period}
              </p>
            </div>
          </div>
        </div>
        <div className="snaps">
          {photos.map(({ file, size, alt }, i) => (
            <div key={file} className="pop" style={vars({ "--r": `${SNAP_TILTS[i]}deg`, "--d": i * 4 })}>
              <Image src={`/front/tutor/${file}`} width={size[0]} height={size[1]} sizes="(max-width: 759px) 90vw, 330px" alt={alt} />
            </div>
          ))}
        </div>
        <div className="me pop">
          <CutoutPaper shape="splat" paper="honey" seed={38} />
          <Image
            src="/front/tutor/portrait-1000.webp"
            width={1000}
            height={1543}
            sizes="(max-width: 759px) 270px, 400px"
            alt={`${personalInfo.name} in the green FEU Tech polo shirt`}
          />
        </div>
      </div>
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
      <Drip color="#07753f" seed={57} />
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
      <Tutor />
      <Specials repos={repos} />
      <Barista />
      <Ingredients />
      <Checkout />
    </>
  );
}
