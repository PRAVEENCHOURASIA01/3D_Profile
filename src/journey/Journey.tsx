import { lazy, Suspense, useLayoutEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  AudioLines,
  BookOpen,
  Menu,
  Mouse,
  VolumeX,
} from "lucide-react";
import { FaGithub } from "react-icons/fa";
import { Header } from "../Story";
import { External, Resume } from "../Content";
import { profile } from "../profile";
import { stops, num } from "../route";
import { controls, Drive, span, stepTo } from "./drive";
import "./journey.css";

const Expedition = lazy(() => import("./Expedition"));
export const exhibits = [
  {
    title: ["Praveen", "Chourasia"],
    line: "I build language models, search systems and real-time vision pipelines.",
    label: "Meet Praveen",
    to: "about",
  },
  {
    title: ["MiniGPT", "-X"],
    line: "I trained a 12-million-parameter GPT from scratch on my laptop in 73 minutes.",
    label: "Inside MiniGPT-X",
    to: "project/minigpt-x",
  },
  {
    title: ["Precedent", ""],
    line: "I built a search engine that matches stack traces to past incidents and verifies its citations.",
    label: "Explore Precedent",
    to: "project/precedent",
  },
  {
    title: ["DevOps ", "MCP"],
    line: "I gave an AI assistant access to one project, with read-only tools and a record of every request.",
    label: "Explore DevOps MCP",
    to: "project/devops-mcp",
  },
  {
    title: ["Robotics ", "& vision"],
    line: "From underwater navigation at Team SRMAUV to GPU video analytics at Intel.",
    label: "My experience",
    to: "career",
  },
  {
    title: ["Let’s build ", "something."],
    line: "I’m open to AI engineering roles, freelance work and collaborations.",
    label: "Get in touch",
    to: "contact",
  },
];
type Props = {
  paused: boolean;
  quiet: boolean;
  sound: boolean;
  toggle: () => void;
  flip: boolean;
  fail: () => void;
};
export function Journey({ paused, quiet, sound, toggle, flip, fail }: Props) {
  const [drive] = useState(() => new Drive());
  const [i, set] = useState(0);
  const surface = useRef<HTMLDivElement>(null);
  const plaque = useRef<HTMLAnchorElement>(null);
  const pick = useRef<(x: number, y: number) => boolean>(() => false);
  const info = exhibits[i];
  const extra =
    stops[i].links[1] ??
    (i === 0 ? ["All projects", "projects"] : ["Résumé", ""]);
  useLayoutEffect(() => {
    drive.paused = paused;
    drive.quiet = quiet;
    drive.flip = flip;
    if (quiet) drive.intro = 0;
    if (paused) return;
    return controls(surface.current!.closest("main")!, drive, (x, y) =>
      pick.current(x, y),
    );
  }, [paused, quiet, flip, drive]);
  return (
    <>
      <div ref={surface} className="viewport" aria-hidden="true">
        <Suspense>
          <Expedition
            drive={drive}
            plaque={plaque}
            pick={pick}
            onStation={set}
            fail={fail}
          />
        </Suspense>
      </div>
      <Header journey restart={() => drive.seek(0)} />
      <div className="script" aria-live="polite" aria-atomic="true">
        <div className={"sceneText scene" + i}>
          <div className="kicker">
            {stops[i].subject}
            {!i && (
              <>
                {" "}
                <span /> Chennai, India
              </>
            )}
          </div>
          <h1>
            {info.title[0]}
            {!i || i >= 4 ? <br /> : null}
            <em>{info.title[1]}</em>
          </h1>
          <p>{info.line}</p>
          <div className="actions">
            {i === 5 ? (
              <External href={profile.social.github} styleName="cta">
                <FaGithub /> GitHub
              </External>
            ) : (
              <button
                className="cta"
                onClick={() => drive.seek((i + 1) * span)}
              >
                {" "}
                {i === 0 ? "Begin journey" : "Continue"}
                <ArrowRight size={18} />
              </button>
            )}
            {i === 5 ? (
              <Resume />
            ) : (
              <a className="secondary" href={"#" + extra[1]}>
                {extra[0]}
                <ArrowUpRight size={16} />
              </a>
            )}
          </div>
        </div>
      </div>
      <a
        ref={plaque}
        className="inspect"
        aria-haspopup="dialog"
        href={"#" + info.to}
        hidden
        onFocus={() => (drive.focus = true)}
        onBlur={() => (drive.focus = false)}
        onPointerEnter={() => (drive.focus = true)}
        onPointerLeave={() => (drive.focus = false)}
      >
        {info.label} <ArrowUpRight size={15} />
      </a>
      <footer>
        <div className="track">
          <button
            aria-label="Previous stop"
            onClick={() => drive.seek(stepTo(drive.distance, -1))}
          >
            <ArrowLeft size={18} />
          </button>
          <span>{num(i)}</span>
          <nav aria-label="Journey stops">
            {stops.map((o, j) => (
              <button
                aria-current={i === j ? "step" : undefined}
                key={j}
                aria-label={o.name}
                title={o.name}
                onClick={() => drive.seek(span * j)}
              >
                <i />
              </button>
            ))}
          </nav>
          <span>06</span>
          <button
            aria-label="Next stop"
            onClick={() => drive.seek(stepTo(drive.distance, 1))}
          >
            <ArrowRight size={18} />
          </button>
        </div>
        <span className="guidance">
          <Mouse size={16} /> Scroll {flip ? "down" : "up"} to move · Point to
          look
        </span>
        <span className="swipe">Swipe up</span>
        <div className="filmOptions">
          <button
            aria-label={sound ? "Mute sound" : "Enable sound"}
            aria-pressed={sound}
            onClick={toggle}
          >
            {sound ? <AudioLines size={19} /> : <VolumeX size={18} />}
          </button>
          <a href="#read">
            <BookOpen size={16} /> Read portfolio
          </a>
          <a href="#menu" className="desktopMenu" aria-label="Menu">
            <Menu size={18} />
          </a>
        </div>
      </footer>
    </>
  );
}
