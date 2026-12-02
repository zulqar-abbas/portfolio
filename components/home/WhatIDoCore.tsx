import { Fragment } from "react";
import type { WhatIDo } from "@/lib/site/schema";

type Core = WhatIDo["core"];

/** Gap, in characters, between the longest panel path and its note. */
const PANEL_GAP = 3;

/**
 * The dark setup panel's text equivalent IS its text: one `<pre>` (read by screen readers as is, never
 * `aria-hidden`) with the comment line, each path padded to one column (longest path + 3 spaces, so
 * "CLAUDE.md   rules…" and "skills/     review…" line up), and the done line. The spans only colour it.
 * `tests/components/whatIDo.test.tsx` pins the exact six lines.
 */
function SetupPanel({ panel, projects, legacyProjects }: Pick<Core, "panel" | "projects" | "legacyProjects">) {
  const col = Math.max(...panel.rows.map((r) => r.path.length)) + PANEL_GAP;
  return (
    <div className="wd-setup">
      <pre className="wd-setup-pre">
        <span className="wd-setup-c">{panel.comment}</span>
        {"\n"}
        {panel.rows.map((row) => (
          <Fragment key={row.path}>
            <span className="wd-setup-hl">{row.path.padEnd(col)}</span>
            {row.note}
            {"\n"}
          </Fragment>
        ))}
        <span className="wd-setup-ok">{panel.done}</span>
      </pre>
      <ul className="wd-projs">
        {projects.map((p) => (
          <li key={p}>{p}</li>
        ))}
        <li className="wd-projs-more">{legacyProjects}</li>
      </ul>
    </div>
  );
}

/**
 * Core service card of "What I do" (R1 §1, mockup round 7 `.core`): kicker pill, heading, body, result line
 * (accent left border), a `mailto:` link to `email` (the "→" comes from CSS, like "Read the case study →"),
 * and the dark monospace setup panel with the projects chips. Two columns on wide containers; the panel
 * stacks under the text on narrow ones. The panel is a deliberate dark "screen" in both themes (own colours,
 * like the case-study replays). Server component. Consumer: `components/home/WhatIDo.tsx`.
 */
export function WhatIDoCore({ core, email }: { core: Core; email: string }) {
  return (
    <article className="wd-core">
      <div className="wd-core-txt">
        <p className="wd-pill">{core.kicker}</p>
        <h3>{core.heading}</h3>
        <p>{core.body}</p>
        <p className="wd-result">{core.result}</p>
        <a className="wd-more" href={`mailto:${email}`}>
          {core.link}
        </a>
      </div>
      <div className="wd-core-vis">
        <SetupPanel panel={core.panel} projects={core.projects} legacyProjects={core.legacyProjects} />
      </div>
    </article>
  );
}
