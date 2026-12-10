import { test } from "node:test";
import { strict as assert } from "node:assert";
import { cardIdValid, publicCard } from "../netlify/functions/_card-data.mjs";
test("strict IDs reject traversal and URL fragments", () => {
  assert.equal(cardIdValid("emp-ryan-hill"), true);
  for (const s of ["../../secret", "a/b", "", "x?foo=1", "a b", "<script>"]) assert.equal(cardIdValid(s), false);
});
test("draft cards never become public", () => {
  assert.equal(publicCard({ id: "a", name: "Example", published: false }), null);
});
test("only approved public fields are returned", () => {
  const p = publicCard({ id: "sample", name: "Sample", role: "Operator", published: true, photo: "private", competencies: { Driven: 5 }, notes: "private", projects: ["private"], phone: "private" });
  assert.equal(p.name, "Sample"); assert.equal(p.role, "Operator");
  for (const k of ["photo", "competencies", "notes", "projects", "phone"]) assert.equal(Object.hasOwn(p, k), false);
});
