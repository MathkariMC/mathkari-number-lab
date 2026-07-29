import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request("http://localhost/", {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

test("server-renders the Mathkari Number Lab", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>Mathkari Number Lab<\/title>/i);
  assert.match(html, /Mathkari Number Lab/);
  assert.match(html, /mathkari-logo\.svg/);
  assert.match(html, /role="switch"/);
  assert.match(html, /No trivial 1² or 1³ questions/);
});

test("keeps normal questions purposeful and provides hard mode", async () => {
  const source = await readFile(
    new URL("../app/NumberLab.tsx", import.meta.url),
    "utf8",
  );

  assert.match(source, /hardMode/);
  assert.match(source, /random\(6, 20\)/);
  assert.match(source, /random\(3, 10\)/);
  assert.match(source, /random\(4, 12\)/);
  assert.match(source, /const normalPrimes = \[11,/);
  assert.match(source, /random\(2, 10\)/);
  assert.match(source, /Find the square root/);
  assert.match(source, /Find the cube root/);
  assert.match(source, /Find the exponent/);

  await access(new URL("../public/mathkari-logo.svg", import.meta.url));
});
