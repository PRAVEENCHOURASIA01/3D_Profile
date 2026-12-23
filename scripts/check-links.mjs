import { readFileSync } from "node:fs";
const urls = [
  ...new Set(readFileSync("src/profile.ts", "utf8").match(/https:\/\/[^"]+/g)),
];
for (let n = 0; n < urls.length; n += 4)
  await Promise.all(
    urls.slice(n, n + 4).map(async (url) => {
      try {
        const r = await fetch(url, { signal: AbortSignal.timeout(12000) });
        console.log(r.status, url, r.redirected ? r.url : "");
        await r.body.cancel();
      } catch (e) {
        console.log(url, e.message);
      }
    }),
  );
