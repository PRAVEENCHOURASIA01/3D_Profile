import {
  ArrowUpRight,
  ArrowRight,
  ArrowLeft,
  Menu,
  BookOpen,
  RotateCcw,
  AudioLines,
  VolumeX,
} from "lucide-react";
import { FaGithub } from "react-icons/fa";
import { External, Resume } from "./Content";
import { profile } from "./profile";
import { stops, num, imageOf, linkTo } from "./route";
import type { CSSProperties } from "react";

export function Plate({ i, live = true }: { i: number; live?: boolean }) {
  const scene = stops[i];
  return (
    <picture
      className={"plate" + (live ? " visible" : "")}
      style={
        {
          "--x": scene.focus[0] * 100 + "%",
          "--y": scene.focus[1] * 100 + "%",
        } as CSSProperties
      }
    >
      <source media="(max-width: 780px)" srcSet={imageOf(i, "-small")} />
      <img
        src={imageOf(i)}
        alt=""
        decoding="async"
        fetchPriority={live ? "high" : "low"}
      />
    </picture>
  );
}
export function Header({
  staticMode = false,
  journey = false,
  restart,
}: {
  staticMode?: boolean;
  journey?: boolean;
  restart?: () => void;
}) {
  return (
    <header>
      <a
        className="brand"
        onClick={
          restart
            ? (e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                e.preventDefault();
                e.stopPropagation();
                restart();
              }
            : undefined
        }
        href={staticMode ? "#read" : journey ? "#journey" : linkTo(0)}
        aria-label="Praveen Chourasia, home"
      >
        <img src="/chip.svg" width="52" height="44" alt="" />
      </a>
      <nav aria-label="Portfolio">
        <a href={staticMode ? "#read" : "#about"}>About</a>
        <a href={staticMode ? "#work" : "#projects"}>Projects</a>
        <a href={staticMode ? "#experience" : "#career"}>Experience</a>
        <Resume />
        {journey && <a href="#contact">Contact</a>}
      </nav>
      <div className="utility">
        <a
          className="outline"
          href={staticMode ? "#reach" : journey ? linkTo(0) : "#contact"}
        >
          <span>{journey ? "View portfolio" : "Get in touch"}</span>
          <span className="compact">
            {journey ? "Portfolio" : "Contact"}
          </span>{" "}
          <ArrowUpRight size={17} />
        </a>
        {!staticMode && (
          <a className="mobileMenu" href="#menu" aria-label="Menu">
            <Menu />
          </a>
        )}
      </div>
    </header>
  );
}
export function Story({
  i,
  staticMode = false,
}: {
  i: number;
  staticMode?: boolean;
}) {
  const item = stops[i];
  return (
    <div className={"caption " + item.id}>
      <div className="kicker">
        {item.subject}
        {i === 0 && (
          <>
            <span /> Chennai, India
          </>
        )}
      </div>
      <h1>
        {item.title[0]}
        <br />
        <em>{item.title[1]}</em>
      </h1>
      <p>
        {item.synopsis
          .split(
            /(up to 8×|73 minutes|686 automated tests|96% coverage|one project)/,
          )
          .map((s, j) => (j % 2 ? <strong key={j}>{s}</strong> : s))}
      </p>
      <div className="actions">
        {i === 0 ? (
          <>
            <a className="cta" href={staticMode ? "#work" : linkTo(1)}>
              Explore my work <ArrowRight size={19} />
            </a>
            <a className="bioLink" href={staticMode ? "#read" : "#about"}>
              <img src="/film/praveen.webp" alt="" width="34" height="34" />
              Meet Praveen
            </a>
          </>
        ) : i === 5 ? (
          <>
            <External href={profile.social.github} styleName="cta">
              <FaGithub size={19} /> GitHub
            </External>
            <External href={profile.social.linkedin}>LinkedIn</External>
            <a href={"mailto:" + profile.contact.email}>
              Email
              <ArrowUpRight size={16} />
            </a>
            <Resume />
          </>
        ) : (
          item.links.map(([label, to], n) => (
            <a
              key={to}
              className={n === 0 ? "cta" : "secondary"}
              href={"#" + to}
            >
              {label}
              <ArrowUpRight size={17} />
            </a>
          ))
        )}
      </div>
      {i === 5 && (
        <div className="extras">
          <a href="#projects">All projects</a>
          <a href="#contact">More ways to connect</a>
        </div>
      )}
    </div>
  );
}
export function Controls({
  i,
  sound,
  toggle,
}: {
  i: number;
  sound: boolean;
  toggle: () => void;
}) {
  const next = (i + 1) % stops.length;
  return (
    <footer>
      <div className="sequence">
        <button
          type="button"
          className="prev"
          aria-label="Previous chapter"
          disabled={!i}
          onClick={() => {
            if (i) location.hash = linkTo(i - 1);
          }}
        >
          <ArrowLeft size={18} />
        </button>
        <span>{num(i)}</span>
        <a href="#menu" className="pick" aria-label="Choose chapter">
          {num(i)} / 06
        </a>
        <nav aria-label="Chapters">
          {stops.map((o, index) => (
            <a
              key={o.id}
              href={linkTo(index)}
              aria-label={o.name}
              title={o.name}
              aria-current={i === index ? "step" : undefined}
            >
              <i />
            </a>
          ))}
        </nav>
        <span>06</span>
      </div>
      <div className="filmOptions">
        <button
          aria-label={sound ? "Mute sound" : "Enable sound"}
          aria-pressed={sound}
          title={sound ? "Mute sound" : "Enable sound"}
          onClick={toggle}
        >
          {sound ? <AudioLines size={19} /> : <VolumeX size={18} />}
        </button>
        <a className="returnJourney" href="#journey">
          3D journey
        </a>
        <a href="#read">
          <BookOpen size={16} /> Read portfolio
        </a>
        <a href="#menu" className="desktopMenu" aria-label="Menu">
          <Menu size={18} />
        </a>
      </div>
      <a
        className="next"
        href={next ? linkTo(next) : "#replay"}
        aria-label={next ? "Next chapter, " + stops[next].name : "Replay intro"}
      >
        <img src={imageOf(next, "-thumb")} alt="" />
        <span>
          <small>{next ? "Up next" : "Back to start"}</small>
          {next ? stops[next].name : "Replay intro"}
        </span>
        {next ? <ArrowRight size={19} /> : <RotateCcw size={18} />}
      </a>
    </footer>
  );
}
