// ============================================================
// THE STAGE
// ============================================================
// One pinned screen with seven scenes: the café's name, the five featured
// projects and the wall of fame. lib/front/stage.ts turns one scene on at a
// time as the visitor scrolls; the beans, big words and colours are its job.
// This file is the content, and it reads in order without any script.
// ============================================================

import Image from "next/image";
import type { ReactNode } from "react";
import { Drip, Gauge, Rows, inkOn, vars } from "@/components/front/pieces";
import {
  PAPERS,
  STAGE_STOPS,
  championCopy,
  doorLines,
  epilagKey,
  readLine,
  searches,
  stopCopy,
  stops,
  type StopCopy,
  type StopSlug,
} from "@/data/front-page";
import { achievementsData, personalInfo, projectsData, type Achievement } from "@/data/portfolio";
import { inWords } from "@/lib/front/stickers";
import Trophies from "@/components/front/trophies";

/** The three wins that fill the last scene. Every other award is a stamp on the loyalty card. */
export const champions: readonly Achievement[] = achievementsData.filter((a) => a.title === "Champion").slice(0, 3);

const external = { target: "_blank", rel: "noopener noreferrer" } as const;

function Ticket({ slug, children, button, after }: { slug: StopSlug; children?: ReactNode; button?: ReactNode; after?: ReactNode }) {
  const project = projectsData.find((p) => p.slug === slug)!;
  const copy: StopCopy = stopCopy[slug];
  return (
    <div className="ticket">
      <h2>
        <span className="vh">{project.title}: </span>
        {copy.headline}
      </h2>
      <p>{copy.line}</p>
      {children}
      <div className="acts">
        {button}
        <a
          className={button ? undefined : "go"}
          href={project.demoUrl}
          aria-label={button ? `${copy.open}: ${project.title}` : undefined}
          {...external}
        >
          {copy.open}
        </a>
        {project.repoUrl && (
          <a href={project.repoUrl} aria-label={`Code of ${project.title} on GitHub`} {...external}>
            Code
          </a>
        )}
        <a href={`/walk-in#${slug}`} data-project={slug} aria-label={`Recipe: more about ${project.title}`}>
          Recipe
        </a>
      </div>
      {after}
    </div>
  );
}

function Scene({ slug, on = false, children }: { slug: string; on?: boolean; children: ReactNode }) {
  return (
    <article className={`scene s-${slug}${on ? " on" : ""}`} data-scene={slug}>
      {children}
    </article>
  );
}

/** A block of the podium: the winners stand on its icing, and the award is written on its front. */
function PodiumBlock({ win, index }: { win: Achievement; index: number }) {
  const { line, paper, icing, photo } = championCopy[win.event!];
  const [width, height] = photo.size;
  return (
    <li style={vars({ "--p": PAPERS[paper][0], "--t": inkOn(paper) })}>
      <Image
        src={`/front/champions/${photo.file}`}
        width={width}
        height={height}
        alt={photo.alt}
        sizes="(max-width: 759px) 48vw, 32vw"
        fetchPriority="low"
      />
      <div>
        <Drip color={PAPERS[icing][0]} seed={index * 53 + 11} />
        <h3>
          <span>1st</span> {win.event}
        </h3>
        <p>{line}</p>
      </div>
    </li>
  );
}

export default function Stage() {
  return (
    <section className="stage" aria-label="Signature drinks">
      {stops.slice(0, STAGE_STOPS).map(([id], i) => (
        <i key={id} id={id} style={vars({ "--i": i })} />
      ))}
      <div className="pin">
        <Scene slug="top" on>
          <div className="ticket">
            <h1>
              {personalInfo.name} <span>{personalInfo.role}</span>
            </h1>
            <p>{personalInfo.tagline}</p>
            <div className="acts">
              <a className="go" href="#epilag">
                Scroll to order
              </a>
              <a href={personalInfo.resumeUrl} {...external}>
                Résumé
              </a>
            </div>
          </div>
          <div className="right">
            <Gauge />
          </div>
        </Scene>

        <Scene slug="epilag">
          <Ticket
            slug="epilag"
            button={
              <button className="go swat" type="button">
                Swat it
              </button>
            }
          >
            <Rows rows={stopCopy.epilag.rows} />
          </Ticket>
          <div className="alert-key" hidden>
            <p>{epilagKey.note}</p>
            <ul>
              {epilagKey.levels.map(([color, label]) => (
                <li key={label}>
                  <i style={vars({ "--c": color })} />
                  {label}
                </li>
              ))}
            </ul>
          </div>
        </Scene>

        <Scene slug="kitako">
          <div className="finder">
            <div className="search">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" aria-hidden="true">
                <circle cx="10" cy="10" r="7" />
                <path d="M15.5 15.5L21 21" />
              </svg>
              <span className="query" lang="fil" aria-live="polite">
                {searches[0].text}
              </span>
            </div>
            <div className="chips" role="group" aria-label="Try a search" lang="fil">
              {searches.map(({ key, text }, i) => (
                <button key={key} type="button" data-q={key} aria-pressed={i === 0}>
                  {text}
                </button>
              ))}
            </div>
          </div>
          <Ticket slug="kitako">
            <Rows rows={stopCopy.kitako.rows} />
            <Trophies {...stopCopy.kitako.awards} />
          </Ticket>
        </Scene>

        <Scene slug="kislap">
          <Ticket slug="kislap">
            <div className="read-line" lang="fil">
              {readLine.map(([word, sounds]) => (
                <button key={word} type="button" aria-pressed={false} data-word={word} data-sounds={sounds}>
                  {word}
                </button>
              ))}
            </div>
            <Rows rows={stopCopy.kislap.rows} />
          </Ticket>
        </Scene>

        <Scene slug="cs-expo-2026">
          <Ticket
            slug="cs-expo-2026"
            button={
              <button className="go scan" type="button">
                {doorLines.scan}
              </button>
            }
            after={<p className="door" aria-live="polite" />}
          >
            <Rows rows={stopCopy["cs-expo-2026"].rows} />
          </Ticket>
        </Scene>

        <Scene slug="homestead">
          <Ticket
            slug="homestead"
            button={
              <button className="go launch" type="button">
                Launch
              </button>
            }
          />
          <Rows rows={stopCopy.homestead.rows} className="side" />
        </Scene>

        <Scene slug="wall">
          <h2 className="vh">
            Wall of fame: champion, {inWords(champions.length)} times in {champions[0].year}
          </h2>
          <ol>
            {champions.map((win, i) => (
              <PodiumBlock key={win.event} win={win} index={i} />
            ))}
          </ol>
        </Scene>
      </div>
    </section>
  );
}
