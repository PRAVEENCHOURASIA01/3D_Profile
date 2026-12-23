import { readFileSync, readdirSync, writeFileSync } from "node:fs";
const lock = JSON.parse(readFileSync("package-lock.json", "utf8"));
let text =
  "GitHub icon by Font Awesome 5 via react-icons, https://fontawesome.com/ (CC BY 4.0 https://creativecommons.org/licenses/by/4.0/). Original icon, rendered in the surrounding text color. GitHub is a trademark of GitHub, Inc.\n";
for (const [dir, pkg] of Object.entries(lock.packages)) {
  if (!dir || pkg.dev) continue;
  const file = readdirSync(dir).find((n) =>
    /^licen[sc]e(\.md|\.txt)?$/i.test(n),
  );
  if (!file && dir === "node_modules/@react-three/fiber") {
    text +=
      "\n@react-three/fiber " +
      pkg.version +
      "\n" +
      readFileSync("scripts/fiber-LICENSE.txt", "utf8");
    continue;
  }
  if (!file) throw Error("Missing " + dir);
  text +=
    "\n\n" +
    dir.slice(13) +
    " " +
    pkg.version +
    "\n\n" +
    readFileSync(dir + "/" + file, "utf8").trim() +
    "\n";
}
writeFileSync(
  "public/licenses.txt",
  text
    .split("\n")
    .map((l) => l.trimEnd())
    .join("\n"),
);
