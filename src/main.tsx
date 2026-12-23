import { audible, toggleSound, shutdown, pauseAudio } from "./sound";
import {
  Component,
  lazy,
  Suspense,
  useEffect,
  useLayoutEffect,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowUpRight,
  BookOpen,
  ChevronsRight,
  Menu,
  Mouse,
  X,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import { FaGithub } from "react-icons/fa";
import {
  Bio,
  Career,
  Contact,
  Detail,
  External,
  Index,
  Reading,
  Resume,
  projects,
} from "./Content";
import { profile } from "./profile";
import { state as s, input, jump, stop, skip, save } from "./director";
import { nearest, stops } from "./route";
import "./style.css";
const Stage = lazy(() => import("./world/Stage"));
const hash = () => location.hash.slice(1);
const reading = (v: string) => ["read", "work", "reach"].includes(v);
const station = (v: string) => stops.findIndex((a) => "station/" + a.id === v);
if (station(hash()) >= 0) jump(station(hash()));
if (!location.hash && matchMedia("(prefers-reduced-motion: reduce)").matches)
  history.replaceState(null, "", "#read");
class Boundary extends Component<{ children: ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    s.fail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
function App() {
  const [, refresh] = useReducer((n) => n + 1, 0);
  const [route, setRoute] = useState(hash),
    [filter, set] = useState(""),
    [failed, fail] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null),
    play = useRef<HTMLDivElement>(null);
  const read = reading(route) || failed,
    pr = projects.find((i) => "project/" + i.id === route);
  const panel =
    !read &&
    (pr || ["about", "career", "contact", "menu", "projects"].includes(route));
  const intro = s.intro < 4.5;
  s.notify = refresh;
  s.fail = () => fail(true);
  s.paused = !!panel || read;
  useLayoutEffect(() => {
    document.addEventListener("visibilitychange", pauseAudio);
    const change = () => {
      const to = hash(),
        i = station(to);
      if (i >= 0 && !history.state?.resume) jump(i);
      if (to === "replay") {
        history.replaceState(null, "", location.pathname);
        jump(0, true);
      }
      stop();
      setRoute(hash());
      s.dirty = true;
      refresh();
    };
    window.addEventListener("hashchange", change);
    return () => {
      window.removeEventListener("hashchange", change);
      document.removeEventListener("visibilitychange", pauseAudio);
      shutdown();
    };
  }, []);
  useEffect(() => {
    if (read) {
      shutdown();
      s.ready = false;
      if (route === "work" || route === "reach")
        document.getElementById(route)?.scrollIntoView();
      else window.scrollTo(0, 0);
      return;
    }
    if (!s.ready && !document.createElement("canvas").getContext("webgl2")) {
      fail(true);
      return;
    }
    const off = input(play.current!);
    return off;
  }, [read, route]);
  useLayoutEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (panel) {
      el.showModal();
      el.scrollTop = 0;
      el.querySelector("button")?.focus();
    } else el.close();
  }, [panel, route]);
  function close() {
    if (history.state?.inside) history.back();
    else {
      history.replaceState(null, "", location.pathname);
      setRoute("");
      s.dirty = true;
    }
  }
  function link(e: React.MouseEvent) {
    const a = (e.target as Element).closest("a");
    if (!a || !a.hash || a.target || e.metaKey || e.ctrlKey || e.shiftKey)
      return;
    e.preventDefault();
    if (station(hash()) >= 0 && station(a.hash.slice(1)) < 0)
      history.replaceState(
        { ...history.state, resume: true },
        "",
        location.href,
      );
    if (station(a.hash.slice(1)) >= 0)
      (document.activeElement as HTMLElement)?.blur();
    history.pushState({ inside: true }, "", a.hash);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  }
  if (read)
    return (
      <div onClick={link}>
        {failed && <p className="error">3D unavailable · Reading view</p>}
        <Reading live={!failed} />
      </div>
    );
  const i = s.active >= 0 ? s.active : nearest(s.distance),
    room = stops[i];
  return (
    <div ref={play} className="play" onClick={link}>
      <div
        aria-hidden="true"
        className="stage"
        style={{ opacity: s.ready ? 1 : 0 }}
      >
        <Boundary>
          <Suspense>
            <Stage />
          </Suspense>
        </Boundary>
      </div>
      <div className="shutter" />
      <div className="shade" />
      <header>
        <a className="brand" href="#about">
          <img src="/chip.svg" alt="" />
          <span>
            Praveen Chourasia<small>AI Engineer</small>
          </span>
        </a>
        <nav>
          <a href="#projects">Projects</a>
          <Resume />
          <a href="#contact">Contact</a>
          <a href="#menu" aria-label="Menu">
            <Menu />
          </a>
        </nav>
      </header>
      {intro ? (
        <>
          <div className="hero">
            <span className="eyebrow">Inside the GPU</span>
            <h1>
              Praveen
              <br />
              Chourasia
            </h1>
            <h3>AI Engineer</h3>
          </div>
          <button className="skip" onClick={skip}>
            Skip intro <ChevronsRight size={17} />
          </button>
        </>
      ) : null}
      <div
        className="trace"
        style={{ visibility: intro ? "hidden" : "visible" }}
      >
        {stops.map((o, n) => (
          <a
            key={o.id}
            href={"#station/" + o.id}
            title={o.name}
            aria-label={o.name}
            aria-current={n === i ? "step" : undefined}
          >
            <i />0{n + 1}
          </a>
        ))}
      </div>
      <svg className="leader" aria-hidden="true">
        <line stroke="#85d9e8" strokeWidth="2" />
      </svg>
      <div className="plaque" hidden>
        <span className="eyebrow">
          {room.tag}
          {i === 0 ? "  /  −10 m" : ""}
        </span>
        <strong>{room.title}</strong>
        {i === 5 ? (
          <>
            <External href={profile.social.github} styleName="primary">
              <FaGithub />
              GitHub
            </External>
            <External href={profile.social.linkedin}>LinkedIn</External>
            <a href={"mailto:" + profile.contact.email}>Email</a>
            <Resume />
          </>
        ) : (
          <a href={"#" + room.to}>
            {room.label} <ArrowUpRight size={17} />
          </a>
        )}
        {i === 2 && (
          <a href="#project/rag-lens">
            RAG Lens <ArrowUpRight size={16} />
          </a>
        )}
      </div>
      {!intro && (
        <>
          <div className="where">
            <span className="eyebrow">
              Inside the GPU &nbsp; / &nbsp; 0{i + 1}
            </span>
            <h3>{room.name}</h3>
          </div>
          {i !== 5 ? (
            <div className="hint">
              <Mouse size={17} />
              Scroll {s.flip ? "↓" : "↑"} to walk
            </div>
          ) : (
            <div className="finish">
              <a href="#projects">Explore all projects</a>
              <a href="#station/landing">Back to start</a>
              <a href="#replay">Replay intro</a>
            </div>
          )}
          <div className="pad">
            <small>Swipe up to walk</small>
            {[1, -1].map((v) => (
              <button
                key={v}
                aria-label={v === 1 ? "Walk forward" : "Walk back"}
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  s.direction = v;
                }}
                onLostPointerCapture={() => (s.direction = 0)}
              >
                {v === 1 ? <ArrowUp /> : <ArrowDown />}
              </button>
            ))}
          </div>
        </>
      )}
      <a className="read" href="#read">
        <BookOpen size={17} /> Read portfolio
      </a>
      <dialog
        ref={dialog}
        aria-label={pr?.title || route}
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
          <a href="#projects">Project index</a>
          <button aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        {pr ? (
          <Detail item={pr} />
        ) : route === "about" ? (
          <Bio />
        ) : route === "career" ? (
          <Career />
        ) : route === "projects" ? (
          <Index filter={filter} set={set} />
        ) : route === "contact" ? (
          <Contact />
        ) : route === "menu" ? (
          <>
            <h2>Inside the GPU</h2>
            <div className="row">
              <a href="#about">About</a>
              <a href="#career">Career</a>
              <a href="#read">Read portfolio</a>
            </div>
            {stops.map((o, n) => (
              <a key={o.id} className="project" href={"#station/" + o.id}>
                0{n + 1} / {o.name}
              </a>
            ))}
            <p>Walk with W / S or ↑ / ↓. Swipe up on touch.</p>
            <button
              aria-pressed={audible}
              onClick={() => {
                toggleSound();
                refresh();
              }}
            >
              Sound · {audible ? "On" : "Off"}
            </button>{" "}
            <button
              onClick={() => {
                s.flip = !s.flip;
                save();
                refresh();
              }}
            >
              Wheel forward · {s.flip ? "Down" : "Up"} ↕
            </button>{" "}
            <a href="#replay">Replay intro</a>
          </>
        ) : null}
      </dialog>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
