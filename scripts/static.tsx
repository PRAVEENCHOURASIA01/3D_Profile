import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync, writeFileSync } from "node:fs";
import { Reading } from "../src/Content";
import { Header, Plate, Story } from "../src/Story";
const file = "dist/index.html";
const site = process.env.SITE_URL;
const content = renderToStaticMarkup(
  <>
    <div className="film boot">
      <Plate i={0} />
      <div className="grade" />
      <Header staticMode />
      <Story i={0} staticMode />
      <footer>
        <a href="#read">Read portfolio ↓</a>
      </footer>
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
