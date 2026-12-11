import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

test("public profile data never selects or exposes a user birth date", () => {
  const source = fs.readFileSync("src/app/actions/profile.ts", "utf8");
  const publicQuery = source.slice(source.indexOf("export async function getPublicProfileData("));
  const publicUserQuery = publicQuery.slice(0, publicQuery.indexOf("if (!user ||"));
  assert.match(publicUserQuery, /\.select\("uuid username fullName classLevel examFocus city instagram snapchat bio publicProfileEnabled"\)/);
  assert.doesNotMatch(publicUserQuery, /password|email|dob|role|LoginIp|lastKnownIp/i);
  assert.match(publicQuery, /user\.publicProfileEnabled !== true/);
  assert.doesNotMatch(publicQuery, /return\s+user\s*;/);
});
