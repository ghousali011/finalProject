import { test } from "node:test";
import assert from "node:assert/strict";
import { narrate, spokenText } from "../src/utils/narration.js";

test("speaks comparisons and traversal directions", () => {
  assert.equal(spokenText("BFS: A → B, 4 <= 5"), "B F S: A to B, 4 less than or equal to 5");
});

test("cancelled speech cannot advance a replacement sequence", t => {
  let active;
  const events = [];
  globalThis.window = {
    SpeechSynthesisUtterance: class { constructor(text) { this.text = text; } },
    speechSynthesis: {
      speak(utterance) { active = utterance; active.onstart(); },
      cancel() { active.onerror(); },
    },
  };
  t.after(() => { delete globalThis.window; });
  const speak = () => narrate("1 < 3", 2, () => events.push("next"), () => events.push("error"));
  const cancel = speak();
  const stale = active;
  cancel();
  speak();
  stale.onend();
  assert.deepEqual(events, []);
  assert.equal(active.text, "1 less than 3");
  assert.ok(active.rate > 1);
  active.onend();
  active.onerror();
  assert.deepEqual(events, ["next"]);
  speak();
  active.onerror();
  assert.deepEqual(events, ["next", "error"]);
});
