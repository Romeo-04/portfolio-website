# Jhez Café

A personal portfolio with two pages. The front page, `/`, is the café blown up: coffee beans form
every project while the visitor scrolls. `/walk-in` is a 3D café that visitors walk through, with
the same content as a plain HTML menu for phones, search engines and browsers without WebGL. It must
never become a showpiece that hides the content: everything on the front page is in its HTML, and
everything in the 3D café can also be read in the menu.

This repository is public, and `main` deploys to https://jhez-cafe.vercel.app.

## Commands

```
npm ci                             # install
npm run dev                        # run
npx vitest run lib/cafe/x.test.ts  # one test file
npx tsc --noEmit && npm run lint && npm test && npm run build   # full gate, once, after the last edit
```

## Layout

```
app/               the page, metadata and global styles
components/front/  the front page: its content, styles and the script that starts it
components/cafe/   the 3D café at /walk-in, and its panels
components/menu/   the plain HTML menu
data/              all content: projects, experience, awards, the front page's short lines
lib/front/         the front page's stage: the beans, the paint, the big words, the toys
lib/               other logic without rendering, with its tests beside it
public/            images and compressed 3D models
docs/              specs, plans and model credits
```

## Authority

Follow the shared `AUTHORITY.md` (who decides) and `WORKFLOW.md` (how a change ships). If your tool
does not load them, these lanes are the short form. An action that fits two lanes takes the
stricter one.

- **Act without asking:** read, search and edit on a branch. Run the checks and the local site.
  Commit. Push a feature branch, which only makes a preview. Open an issue or a pull request for
  work that was asked for.
- **Ask first; the owner approves:** merge to `main`, because it goes live at once. Close a pull
  request or delete a branch that you did not make. Add a dependency or an outside service. Send
  the owner's files or photo to any outside service. Change the résumé, contact details or other
  facts about the owner. Change a shared setting, such as the rules of a design check.
- **Never:** push straight to `main`. Force-push without a yes that names the branch. Print or
  commit a secret. Invent a project fact, role, award, date, quote or test result.
- **Private data:** none belongs in this repository. Keys live in `.env`, which git ignores.
- **Source of truth for facts:** `data/portfolio.ts` for what the site says, and each project's own
  README for its notes. If two sources disagree, ask.
- **People who may be copied on messages:** nobody.
- **How to write to the owner:** plain words, the result first, short. Say what was tested, what
  was not, and what is left for them to do.

A yes comes from the owner in the chat and covers only what it names. "Merge all open pull
requests" covers the ones open at that moment, not the next one.

## Rules that must never break

1. Every piece of content in `data/portfolio.ts` also appears in the Quick Order menu. So does every
   repo on the specials shelf. The front page links to every project.
2. Text that a visitor reads is true, and the owner sees new text about them before it goes live.
3. Never print, log or commit a secret. Do not read `.env` files into output.
4. No AI attribution on a commit or a pull request: no co-author trailer, no "Generated with" line.
5. Taste belongs to the owner. Show a new look on the real screen before you build it out. "Looks
   bad" ends that direction.

## Work process

- One unit of work has one issue, one branch and one pull request.
- Use the `git-operations` skill in `.claude/skills/` for every commit, push, pull request and merge.
- A change that people see carries screenshots in its pull request.
- Check a visible change in a real browser, at desktop and phone widths. A green build does not show
  that a 3D scene renders.
- Change a doc in the same commit as the code it describes.

## Do not touch

- Untracked files that you did not create. They can be the owner's work in progress.
- Worktrees and branches that belong to another session.

## Writing

Plain English, active voice, one instruction per sentence. This applies to comments, docs, commit
messages and text on the site.
