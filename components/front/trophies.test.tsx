import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import Stage from "@/components/front/stage";
import { stopCopy } from "@/data/front-page";

it("shows every award of KitaKo on its ticket", () => {
  const ticket = renderToStaticMarkup(<Stage />).split('data-scene="kitako"')[1].split("</article>")[0];
  const texts = ticket.split('<div class="trophies">')[1].replace(/<[^>]+>/g, "|");
  const { event, wins } = stopCopy.kitako.awards;
  for (const text of [event, ...wins.flatMap((w) => [w.big, w.small])]) expect(texts).toContain(`|${text}|`);
});
