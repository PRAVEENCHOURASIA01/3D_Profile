import {
  Component,
  lazy,
  Suspense,
  useLayoutEffect,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type CSSProperties,
} from "react";
import { createRoot } from "react-dom/client";
import { ArrowLeft, X, ArrowUpRight } from "lucide-react";
import {
  Bio,
  Career,
  Contact,
  Detail,
  Index,
  Reading,
  Resume,
  projects,
} from "./Content";
import { Plate, Header, Story, Controls } from "./Story";
import { stops, num, station, linkTo, artFor, imageOf } from "./route";
import { memory, hash, reading, listen, motion, cut } from "./director";
import { audible, toggleSound, pauseAudio, shutdown } from "./sound";
import "./style.css";
import { Journey } from "./journey/Journey";

const Stage = lazy(() => import("./world/Stage"));
let webgl: boolean | undefined;
const prefersStill = matchMedia("(prefers-reduced-motion: reduce)");
const facets: Record<string, string> = {
  agents: "Agents & MCP",
  vision: "Vision",
  models: "LLMs",
};
const collection = (to: string) =>
  to === "projects" || Object.hasOwn(facets, to);
const isPanel = (to: string) =>
  collection(to) ||
  ["about", "contact", "career", "menu"].includes(to) ||
  projects.some((p) => "project/" + p.id === to);
if (!hash() && prefersStill.matches) history.replaceState(null, "", "#read");
if (hash() === "replay") {
  history.replaceState(null, "", linkTo(0));
  cut(0, true);
  motion.opening = true;
}

class Boundary extends Component<{ children: ReactNode; onError: () => void }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
function isJourney(to: string): boolean {
  return (
    !to || to === "journey" || (isPanel(to) && history.state?.journey === true)
  );
}
function go(to: string, replace = false) {
  if (to === hash()) return;
  history[replace ? "replaceState" : "pushState"](
    {
      inside: true,
      previous: hash(),
      journey: isPanel(to) && isJourney(hash()),
    },
    "",
    "#" + to,
  );
  window.dispatchEvent(new HashChangeEvent("hashchange"));
}
function advance(i: number) {
  // Travel is one history entry. Back from any detail restores the same view.
  go(
    linkTo(i).slice(1),
    !isJourney(hash()) && !isPanel(hash()) && !reading(hash()),
  );
}

function App() {
  const [route, setRoute] = useState(hash);
  const [chapter, setChapter] = useState(motion.index);
  const [filter, setFilter] = useState(facets[route] || "");
  const [failed, fail] = useState(false);
  const [quiet, setQuiet] = useState(prefersStill.matches);
  const [sound, setSound] = useState(false);
  const [opening, setOpening] = useState(motion.opening && !quiet);
  const [flip, setFlip] = useState(motion.wheel === "down");
  const [loaded, setLoaded] = useState(new Set([motion.index]));
  const [take, setTake] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null),
    film = useRef<HTMLElement>(null);
  const journey = isJourney(route);
  const panel = isPanel(route),
    read = reading(route) || failed;
  const item = projects.find((p) => "project/" + p.id === route);
  const restore = useRef<HTMLElement | null>(null);
  const next = (chapter + 1) % stops.length;
  function skip() {
    motion.opening = false;
    motion.playhead = 1;
    setOpening(false);
    memory.set("seen", "1");
  }
  function audio() {
    toggleSound();
    setSound(audible);
  }
  useLayoutEffect(() => {
    const change = () => {
      let to = hash();
      const index = station(to),
        replay = to === "replay";
      if (index >= 0 || replay) {
        const goal = replay ? 0 : index;
        if (goal !== motion.index || replay) {
          cut(goal, quiet || reading(route) || journey);
          setChapter(goal);
          motion.opening = replay && !quiet;
          setOpening(motion.opening);
          setTake((n) => n + 1);
        } else skip();
        if (replay) {
          history.replaceState(null, "", linkTo(0));
          to = hash();
        }
      } else if (isPanel(to) || reading(to)) skip();
      if (collection(to)) setFilter(history.state?.filter ?? facets[to] ?? "");
      setFlip(motion.wheel === "down");
      setRoute(to);
    };
    const still = () => {
      setQuiet(prefersStill.matches);
      if (prefersStill.matches) go("read");
    };
    window.addEventListener("hashchange", change);
    prefersStill.addEventListener("change", still);
    return () => {
      window.removeEventListener("hashchange", change);
      prefersStill.removeEventListener("change", still);
    };
  }, [route, quiet]);
  useEffect(() => {
    document.addEventListener("visibilitychange", pauseAudio);
    return () => {
      document.removeEventListener("visibilitychange", pauseAudio);
      shutdown();
    };
  }, []);
  useEffect(() => {
    if (read) {
      shutdown();
      setSound(false);
      if (route === "work" || route === "experience" || route === "reach")
        document.getElementById(route)?.scrollIntoView();
      else window.scrollTo(0, 0);
      return;
    }
    if (panel) return;
    const el = film.current!;
    if ((!quiet || journey) && webgl === undefined)
      webgl = !!document.createElement("canvas").getContext("webgl2");
    if (webgl === false) {
      fail(true);
      return;
    }
    if (journey) return;
    const stop = listen(el, advance, skip);
    const warm = window.setTimeout(
      () => setLoaded((prev) => new Set([...prev, chapter, next])),
      550,
    );
    const intro = opening ? window.setTimeout(skip, 3600) : undefined;
    return () => {
      stop();
      clearTimeout(warm);
      clearTimeout(intro);
    };
  }, [read, panel, chapter, route, opening, next, take]);
  useLayoutEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (panel) {
      if (!el.open) {
        restore.current = document.activeElement as HTMLElement;
        el.showModal();
      }
      el.scrollTop = 0;
      el.querySelector<HTMLButtonElement>(".close")?.focus({
        preventScroll: true,
      });
    } else if (el.open) {
      el.close();
      restore.current?.focus({ preventScroll: true });
    }
  }, [panel, route]);
  useLayoutEffect(() => {
    if (!read) film.current?.scrollTo(0, 0);
  }, [chapter, read]);
  function close() {
    if (history.state?.inside) history.back();
    else go(linkTo(chapter).slice(1), true);
  }
  function link(e: React.MouseEvent) {
    const a = (e.target as Element).closest("a");
    if (
      !a?.hash ||
      a.target ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey
    )
      return;
    e.preventDefault();
    const to = a.hash.slice(1),
      index = station(to);
    if (to === hash() && reading(to)) {
      if (to === "read") window.scrollTo(0, 0);
      else document.getElementById(to)?.scrollIntoView();
    } else if (index >= 0) {
      if (to === hash()) skip();
      else advance(index);
      if (e.detail) a.blur();
    } else if (to !== hash()) {
      if (collection(route))
        history.replaceState({ ...history.state, filter }, "", location.href);
      go(to);
    }
  }
  if (read)
    return (
      <div onClick={link}>
        {failed && (
          <div className="notice">
            The 3D view couldn’t load. All projects and contact details are
            available below.
          </div>
        )}
        <Reading live film={!failed} />
      </div>
    );
  const scene = stops[chapter];
  const art = item
    ? artFor(item.id)
    : route === "career" || route === "vision"
      ? 4
      : route === "agents"
        ? 3
        : collection(route)
          ? 1
          : route === "menu"
            ? 0
            : 5;
  return (
    <main
      ref={film}
      onClick={link}
      className={
        journey
          ? "film journey"
          : "film" + (quiet ? " stillMode" : "") + (opening ? " opening" : "")
      }
      style={{ "--accent": scene.accent } as CSSProperties}
    >
      {journey ? (
        <Boundary onError={() => fail(true)}>
          <Journey
            paused={panel}
            quiet={quiet}
            sound={sound}
            toggle={audio}
            flip={flip}
            fail={() => fail(true)}
          />
        </Boundary>
      ) : (
        <>
          <div className="world" aria-hidden="true">
            <div className="scenery">
              {stops.map((o, i) =>
                loaded.has(i) || i === chapter || i === motion.from ? (
                  <Plate key={o.id} i={i} live={i === chapter} />
                ) : null,
              )}
            </div>
            {!quiet && (
              <Boundary onError={() => fail(true)}>
                <Suspense>
                  <Stage paused={panel} fail={() => fail(true)} />
                </Suspense>
              </Boundary>
            )}
            <div className="grade" />
          </div>
          <Header />
          <div className="title" aria-live="polite" aria-atomic="true">
            <Story i={chapter} key={take} />
          </div>
          <Controls i={chapter} sound={sound} toggle={audio} />
          {opening && (
            <button className="skip" onClick={skip}>
              Skip intro
            </button>
          )}
        </>
      )}
      <dialog
        style={
          {
            "--art": "url(" + imageOf(art, "-small") + ")",
            "--accent": stops[art].accent,
            "--rust": stops[art].accent,
          } as CSSProperties
        }
        ref={dialog}
        aria-label={item?.title || route}
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
        onClick={(e) => {
          if (
            e.clientX < e.currentTarget.getBoundingClientRect().left &&
            e.detail
          )
            close();
        }}
      >
        <div className="bar">
          {isPanel(history.state?.previous) && history.state?.inside ? (
            <button onClick={close}>
              <ArrowLeft size={16} />
              Back
            </button>
          ) : (
            <a href={collection(route) ? "#about" : "#projects"}>
              {collection(route) ? "About Praveen" : "All projects"}
              <ArrowUpRight size={16} />
            </a>
          )}
          <button
            aria-label="Close"
            className="close"
            onClick={() => {
              if (isPanel(history.state?.previous))
                go(journey ? "journey" : linkTo(chapter).slice(1), true);
              else close();
            }}
          >
            <X size={21} />
          </button>
        </div>
        <div className="paper">
          {item ? (
            <Detail key={item.id} item={item} />
          ) : route === "about" ? (
            <Bio />
          ) : route === "career" ? (
            <Career />
          ) : collection(route) ? (
            <Index filter={filter} set={setFilter} />
          ) : route === "contact" ? (
            <Contact />
          ) : route === "menu" ? (
            <>
              <h2>Inside the GPU</h2>
              <div className="row">
                <a href="#about">About</a>
                <a href="#projects">Projects</a>
                <a href="#career">Experience</a>
                <Resume />
                <a href="#contact">Contact</a>
              </div>
              <div className="row">
                <a href="#journey">3D journey</a>
                <a href="#read">Read portfolio</a>
              </div>
              <h4>Portfolio chapters</h4>
              {stops.map((s, i) => (
                <a key={s.id} className="chapterLink" href={linkTo(i)}>
                  <span>{num(i)}</span>
                  {s.name}
                  <ArrowUpRight size={18} />
                </a>
              ))}
              <div className="row">
                <a href="#replay">Replay intro</a>
              </div>
              <p>
                {journey
                  ? "Scroll or drag to move, point to look around and select a nearby object to inspect it. Hold W or S to travel, or use the arrow buttons to visit the next stop."
                  : "Swipe up or press → to move forward. Swipe down or press ← to go back. W and S also change chapters."}
              </p>
              <div className="row">
                <button
                  onClick={() => {
                    motion.wheel = flip ? "up" : "down";
                    memory.set("wheel", motion.wheel);
                    setFlip(!flip);
                  }}
                >
                  Scroll forward · {flip ? "Down" : "Up"} ↕
                </button>
                <button onClick={audio}>Sound · {sound ? "On" : "Off"}</button>
              </div>
            </>
          ) : null}
        </div>
      </dialog>
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
