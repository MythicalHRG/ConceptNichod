import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const read = (path) => fs.readFileSync(path, "utf8");

test("Study Hub actions use the current verified session helper", () => {
  const auth = read("src/lib/server-auth.ts");
  const actions = read("src/app/actions/learning.ts");
  assert.match(auth, /getVerifiedSessionUuid/);
  assert.doesNotMatch(auth, /verifySessionCookie/);
  assert.equal((actions.match(/await requireSessionUuid\(\)/g) || []).length, 12);
  assert.doesNotMatch(actions, /const userId = requireSessionUuid\(\)/);
});

test("Study material and topic operations remain scoped to the signed-in user", () => {
  const actions = read("src/app/actions/learning.ts");
  assert.match(actions, /StudyMaterial\.find\(\{ userId \}/);
  assert.match(actions, /StudyMaterial\.deleteOne\(\{ _id: id, userId \}/);
  assert.match(actions, /Topic\.findOne\(\{ _id: input\.topicId, userId \}/);
  assert.match(actions, /Topic\.findOne\(\{ _id: topicId, userId \}/);
});

test("Mock-test grading rejects missing or invalid scores instead of manufacturing zero", () => {
  const actions = read("src/app/actions/learning.ts");
  assert.match(actions, /parsed\.scores\.length !== questions\.length/);
  assert.match(actions, /typeof item\.score !== "number"/);
  assert.match(actions, /item\.score < 0 \|\| item\.score > 10/);
  assert.match(actions, /grading report did not contain valid scores/);
  assert.doesNotMatch(actions, /Number\(rawScore\) \|\| 0/);
});

test("Community operations enforce authenticated ownership and group membership", () => {
  const auth = read("src/lib/server-auth.ts");
  const actions = read("src/app/actions/community.ts");
  assert.match(auth, /getVerifiedSessionUuid/);
  assert.equal((actions.match(/await requireSessionUuid\(\)/g) || []).length, 13);
  assert.match(actions, /memberIds: userId/);
  assert.match(actions, /ownerId: userId/);
  assert.match(actions, /Join the group before posting there/);
  assert.match(actions, /Only the group owner can add students/);
});

test("Community UI and actions do not depend on SimpleX or relay infrastructure", () => {
  const actions = read("src/app/actions/community.ts");
  const ui = read("src/components/community/community-hub.tsx");
  assert.doesNotMatch(actions, /simplex|relay/i);
  assert.doesNotMatch(ui, /simplex|relay/i);
});
