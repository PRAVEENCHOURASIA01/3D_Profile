import { useState, type ReactNode } from "react";
import { ArrowUpRight, Copy } from "lucide-react";
import { FaGithub } from "react-icons/fa";
import { profile as p, type Project } from "./profile";
import { groups } from "./route";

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
export function Bio() {
  return (
    <>
      <span className="eyebrow">
        {p.title} / {p.location}
      </span>
      <h1>{p.name}</h1>
      <img
        className="portrait"
        alt="Praveen Chourasia"
        src={p.photo}
        loading="lazy"
      />
      <h3>{p.tagline}</h3>
      {p.about.paragraphs.map((t) => (
        <p key={t}>{t}</p>
      ))}
      <p>
        B.Tech Computer Science (IoT) · SRM Institute of Science and Technology
      </p>
      <Resume />
    </>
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
export function Career({ read = false }) {
  return (
    <>
      <h2>From underwater robots to edge AI</h2>
      {!read && groups[3].map((id) => <ProjectRow key={id} id={id} />)}
      {p.experience.map((e) => (
        <section key={e.role}>
          <span className="eyebrow">{e.period}</span>
          <h3>{e.org}</h3>
          <b>{e.role}</b>
          {e.points.map((t) => (
            <p key={t}>{t}</p>
          ))}
        </section>
      ))}
      <h2>Awards & credentials</h2>
      {p.achievements.map((a) => (
        <section key={a.title}>
          <b>{a.title}</b>
          <p>
            {a.org} · {a.year}
          </p>
        </section>
      ))}
    </>
  );
}
export function Contact({ read = false }) {
  const [copy, set] = useState("Copy email");
  return (
    <>
      <h2>Let’s build something.</h2>
      <p>{p.contact.message}</p>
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
      <ArrowUpRight />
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
        Project index / {String(list.length).padStart(2, "0")}
      </span>
      <h2>Projects</h2>
      <div className="row">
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
    <article>
      <span className="eyebrow">{i.categories.join(" / ")}</span>
      <h2>{i.title}</h2>
      <h3>{i.tagline}</h3>
      {i.image && (
        <img
          loading="lazy"
          src={i.image}
          alt={i.title + " project photograph"}
        />
      )}
      <p>{i.description}</p>
      <Demo id={i.id} read={read} />
      <ul>
        {i.highlights.map((h) => (
          <li key={h}>{h}</li>
        ))}
      </ul>
      <p className="tech">{i.tech.join(" · ")}</p>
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
export function Reading({ live = false }: { live?: boolean }) {
  const [term, set] = useState("");
  const results = projects.filter((i) =>
    JSON.stringify(i).toLowerCase().includes(term.toLowerCase()),
  );
  return (
    <main className="reader">
      <nav>
        {live && <a href="#station/landing">Explore in 3D</a>}
        <a href="#work">Projects</a>
        <Resume />
        <a href="#reach">Contact</a>
      </nav>
      <img
        className="still"
        src="/bench.webp"
        alt="A field engineer examining a graphics processor"
      />
      <Bio />
      <section id="work">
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
      <Skills />
      <Career read />
      <section id="reach">
        <Contact read={!live} />
      </section>
    </main>
  );
}
