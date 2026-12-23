import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync, writeFileSync } from "node:fs";
import { Reading, Resume } from "../src/Content";
import { profile } from "../src/profile";
const file = "dist/index.html";
const site = process.env.SITE_URL;
const content = renderToStaticMarkup(
  <>
    <div className="play boot">
      <div className="shade" />
      <header>
        <a className="brand" href="#read">
          <img src="/chip.svg" alt="" />
          <span>
            {profile.name}
            <small>{profile.title}</small>
          </span>
        </a>
        <nav>
          <a href="#work">Projects</a>
          <Resume />
          <a href="#reach">Contact</a>
        </nav>
      </header>
      <div className="hero">
        <span className="eyebrow">Inside the GPU</span>
        <h1>
          Praveen
          <br />
          Chourasia
        </h1>
        <h3>AI Engineer</h3>
      </div>
      <a className="read" href="#read">
        Read portfolio
      </a>
    </div>
    <div id="read">
      <Reading />
    </div>
  </>,
);
const html = readFileSync(file, "utf8").replace(
  '<div id="root"></div>',
  () => '<div id="root">' + content + "</div>",
);
writeFileSync(
  file,
  site
    ? html
        .replace("/social.jpg", new URL("/social.jpg", site).href)
        .replace(
          "</head>",
          '<link rel="canonical" href="' + new URL(site).href + '"></head>',
        )
    : html,
);
