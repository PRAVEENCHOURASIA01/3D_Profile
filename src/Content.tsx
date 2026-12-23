import { useEffect, useState, type ReactNode } from "react";
import { ArrowUpRight, Copy } from "lucide-react";
import { FaGithub } from "react-icons/fa";
import { profile as p, type Project } from "./profile";
import { groups, artFor, imageOf, stops } from "./route";

export const projects = [
  p.projects[2],
  p.projects[0],
  p.projects[1],
  ...p.projects.slice(3),
];
export function External({
  href,
  children,
  styleName = "",
}: {
  href: string;
  children: ReactNode;
  styleName?: string;
}) {
  return (
    <a
      className={styleName}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
    >
      {children}
      <ArrowUpRight size={16} />
    </a>
  );
}
export function Resume() {
  return <External href={p.resume}>Résumé</External>;
}
export function Bio({ read = false }: { read?: boolean }) {
  return (
    <section className="biography" data-art="5">
      <div className="portraitBlock">
        <img
          className="portrait"
          alt="Praveen Chourasia"
          src={p.photo}
          loading="lazy"
        />
        <div>
          <span className="eyebrow">{p.title} · Chennai, India</span>
          {read ? (
            <h2>
              About <em>me</em>
            </h2>
          ) : (
            <h2>
              Praveen <em>Chourasia</em>
            </h2>
          )}
          <p>
            B.Tech Computer Science (IoT)
            <br />
            SRM Institute of Science and Technology
          </p>
        </div>
      </div>
      <h3>{p.tagline}</h3>
      <p>
        I got my start on Team SRMAUV, building software for underwater robots.
        When a camera can barely see through the water, you learn to check its
        readings against other sensors.
      </p>
      <p>
        That habit stayed with me. At Intel, I measured how changing the way a
        GPU processes video frames affected throughput across one to eight
        streams. Today I train small transformers, build tools for AI agents and
        test whether search systems find the right evidence.
      </p>
      <div className="row">
        <Resume />
        <a href={read ? "#experience" : "#career"}>Experience</a>
        <a href={read ? "#reach" : "#contact"}>Contact</a>
      </div>
      <Skills />
    </section>
  );
}
export function Skills() {
  return (
    <details>
      <summary>Skills by discipline</summary>
      {Object.entries(p.skills).map(([key, list]) => (
        <section key={key}>
          <h3>{key}</h3>
          <p>{list.join(" · ")}</p>
        </section>
      ))}
    </details>
  );
}
export function Career({ read = false }: { read?: boolean }) {
  return (
    <section id="experience" data-art="4">
      <span className="eyebrow">Experience & education</span>
      <h2>
        From underwater robotics <em>to edge AI</em>
      </h2>
      {p.experience.map((e, i) => (
        <section className="job" key={e.role}>
          <span className="eyebrow">{e.period}</span>
          <h3>{e.org}</h3>
          <b>{e.role}</b>
          <ul>
            {e.points.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          {!read && i === 0 && (
            <a className="inline" href="#project/dlstreamer">
              Video pipeline <ArrowUpRight size={15} />
            </a>
          )}
          {!read && i === 1 && (
            <a className="inline" href="#project/auv">
              Underwater vehicle <ArrowUpRight size={15} />
            </a>
          )}
        </section>
      ))}
      <h3>Awards & credentials</h3>
      {p.achievements.map((a) => (
        <div className="award" key={a.title}>
          <b>{a.title}</b>
          <small>
            {a.org} · {a.year}
          </small>
        </div>
      ))}
      {!read && (
        <>
          <h3>Vision & robotics projects</h3>
          {groups[3].map((id) => (
            <ProjectRow key={id} id={id} />
          ))}
        </>
      )}
    </section>
  );
}
export function Contact({ read = false }) {
  const [copy, set] = useState("Copy email");
  return (
    <>
      <span className="eyebrow">Praveen Chourasia · AI engineer</span>
      <h2>
        Get in <em>touch</em>
      </h2>
      <p>
        {p.availability}. I’m based in {p.location}.
      </p>
      <div className="row">
        <External href={p.social.github}>
          <FaGithub /> GitHub
        </External>
        <External href={p.social.linkedin}>LinkedIn</External>
        <Resume />
      </div>
      <div className="row">
        <a href={"mailto:" + p.contact.email}>{p.contact.email}</a>
        {!read && (
          <button
            aria-live="polite"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(p.contact.email);
                set("Copied");
              } catch {
                set("Select the address to copy");
              }
            }}
          >
            <Copy size={15} />
            {copy}
          </button>
        )}
      </div>
      <div className="row quiet">
        <External href={p.social.twitter}>X</External>
        <External href={p.social.leetcode}>LeetCode</External>
        <External href={p.social.instagram}>Instagram</External>
      </div>
    </>
  );
}
export function ProjectRow({ id }: { id: string }) {
  const item = projects.find((pr) => pr.id === id)!;
  return (
    <a className="project" href={"#project/" + id}>
      <div>
        <strong>{item.title}</strong>
        <small>{item.tagline}</small>
      </div>
      {item.metric && (
        <span className="metric">
          {id === "dlstreamer" ? "Up to " : ""}
          {item.metric.value} <small>{item.metric.label}</small>
        </span>
      )}
      <ArrowUpRight size={20} />
    </a>
  );
}
export function Index({
  filter,
  set,
}: {
  filter: string;
  set: (f: string) => void;
}) {
  const list = projects.filter(
    (i) => !filter || i.categories.some((c) => c === filter),
  );
  return (
    <>
      <span className="eyebrow">
        {list.length} {list.length === 1 ? "project" : "projects"}
      </span>
      <h2>Projects</h2>
      <div className="row filters">
        {["", ...new Set(projects.flatMap((i) => i.categories))].map((f) => (
          <button key={f} aria-pressed={f === filter} onClick={() => set(f)}>
            {f || "All"}
          </button>
        ))}
      </div>
      {list.length ? (
        list.map((i) => <ProjectRow key={i.id} id={i.id} />)
      ) : (
        <p>
          No projects here.{" "}
          <button onClick={() => set("")}>Clear filters</button>
        </p>
      )}
      <Skills />
    </>
  );
}
function Demo({ id, read }: { id: string; read: boolean }) {
  const [n, set] = useState(0);
  const tokens = [
    "Once",
    " upon",
    " a",
    " time",
    ",",
    " a",
    " robot",
    " swam",
    ".",
  ];
  if (id === "minigpt-x")
    return (
      <aside>
        <b>Illustrative sequence</b>
        <p>
          {tokens.map((s, i) => (
            <mark key={i} className={i === n && !read ? "active" : ""}>
              {s}
            </mark>
          ))}
        </p>
        {!read && (
          <button onClick={() => set((n + 1) % tokens.length)}>
            Next token →
          </button>
        )}
      </aside>
    );
  if (id === "precedent")
    return (
      <aside>
        <b>Example trace · illustration only</b>
        <p>TimeoutError at pool.acquire()</p>
        <p>↓ Match error signature + search runbooks</p>
        <p>Example incident A · Connection pool exhausted</p>
        <p>↓ Check cited passage on the server</p>
        <q>A long-running worker held every connection.</q> [A]
      </aside>
    );
  if (id === "rag-lens")
    return (
      <aside>
        <b>RAG Lens benchmark</b>
        <p>
          Hit@5 is the fraction of queries with a relevant result in the first
          five matches.
        </p>
        {["Dense", "Hybrid + cross-encoder reranking"].map((l, i) => (
          <div key={l}>
            {read ? (
              l
            ) : (
              <button aria-pressed={n === i} onClick={() => set(i)}>
                {l}
              </button>
            )}{" "}
            {[0.558, 0.788][i]}
            <div className="scale">
              <div
                style={{
                  width: i ? "78.8%" : "55.8%",
                  background: n === i || read ? "var(--cyan)" : "#758388",
                }}
              />
            </div>
          </div>
        ))}
        {!read && (
          <p aria-live="polite">
            {n
              ? "Lexical and vector matches are fused, then rescored in context."
              : "Rank by embedding similarity alone."}
          </p>
        )}
      </aside>
    );
  if (id === "devops-mcp")
    return (
      <aside>
        One project → MCP policy → dashboard<p>Read Git state · Allowed</p>Write
        file · Blocked
      </aside>
    );
  return null;
}
export function Detail({
  item: i,
  read = false,
}: {
  item: Project;
  read?: boolean;
}) {
  const related = groups.find((a) => a.includes(i.id));
  return (
    <article data-art={artFor(i.id)}>
      <span className="eyebrow">{i.categories.join(" / ")}</span>
      <h2>{i.title}</h2>
      <p className="lead">{i.tagline}</p>
      {i.result && (
        <div className="outcome">
          <strong>{i.result.value}</strong>
          <span>{i.result.context}</span>
        </div>
      )}
      {i.image && (
        <img
          loading="lazy"
          src={i.image}
          alt={i.title + " project photograph"}
        />
      )}
      {!read && !i.image && i.featured && (
        <img className="banner" src={imageOf(artFor(i.id), "-small")} alt="" />
      )}
      <h4>What I built</h4>
      <p>{i.description}</p>
      <p className="tech">{i.tech.join(" · ")}</p>
      <Demo id={i.id} read={read} />
      <h4>Engineering notes</h4>
      <ul>
        {i.highlights.map((h) => (
          <li key={h}>{h}</li>
        ))}
      </ul>
      <div className="row">
        {i.github && (
          <External href={i.github}>
            <FaGithub /> Source
          </External>
        )}
        {i.demo && <External href={i.demo}>Demo</External>}
      </div>
      {!read && related && (
        <>
          <h3>Related work</h3>
          {related
            .filter((x) => x !== i.id)
            .map((id) => (
              <ProjectRow key={id} id={id} />
            ))}
        </>
      )}
    </article>
  );
}
export function Reading({
  live = false,
  film = true,
}: {
  live?: boolean;
  film?: boolean;
}) {
  const [term, set] = useState("");
  const [art, setArt] = useState(5);
  const [seen, setSeen] = useState(new Set([5]));
  useEffect(() => {
    const sections =
      document.querySelectorAll<HTMLElement>(".reader [data-art]");
    function update() {
      let index = 5;
      for (const section of sections) {
        if (section.getBoundingClientRect().top > innerHeight * 0.42) break;
        index = Number(section.dataset.art);
      }
      if (index !== art) {
        setSeen((prev) => (prev.has(index) ? prev : new Set([...prev, index])));
        setArt(index);
      }
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [term, art]);
  const results = projects.filter((i) =>
    [
      i.title,
      i.tagline,
      i.description,
      ...i.tech,
      ...i.highlights,
      ...i.categories,
    ]
      .join(" ")
      .toLowerCase()
      .includes(term.toLowerCase()),
  );
  return (
    <main className="reader">
      <div className="readerArt">
        {stops.map(
          (s, i) =>
            seen.has(i) && (
              <img
                key={s.id}
                loading="lazy"
                alt=""
                srcSet={
                  imageOf(i, "-small") + " 900w, " + imageOf(i) + " 1672w"
                }
                sizes="(max-width:940px) 100vw, 44vw"
                src={imageOf(i, "-small")}
                style={{
                  objectPosition: s.focus[0] * 100 + "% center",
                  opacity: art === i ? 1 : 0,
                }}
              />
            ),
        )}
        <div className="edition">
          <a href="#read" aria-label="Praveen Chourasia · About">
            <img src="/chip.svg" width="50" alt="" />
          </a>
          <div>
            <div className="kicker">Inside the GPU</div>
            <h1>
              Praveen
              <br />
              <em>Chourasia</em>
            </h1>
          </div>
          {live && film && (
            <div className="row">
              <a href="#station/landing">
                View portfolio <ArrowUpRight size={16} />
              </a>
              <a href="#journey">3D journey</a>
            </div>
          )}
        </div>
      </div>
      <div className="readerBody">
        <nav aria-label="Reading view">
          <a href="#read">About</a>
          <a href="#work">Projects</a>
          <a href="#experience">Experience</a>
          <Resume />
          <a href="#reach">Contact</a>
        </nav>
        <Bio read />
        <section id="work" data-art="1">
          <span className="eyebrow">Selected engineering work</span>
          <h2>Projects</h2>
          {live && (
            <input
              type="search"
              aria-label="Search projects"
              placeholder="Search projects and skills"
              value={term}
              onChange={(e) => set(e.target.value)}
            />
          )}
          {!results.length && (
            <button onClick={() => set("")}>No results · Clear search</button>
          )}
          {results.map((i) => (
            <Detail item={i} key={i.id} read />
          ))}
        </section>
        <Career read />
        <section id="reach" data-art="5">
          <Contact read={!live} />
        </section>
      </div>
    </main>
  );
}
