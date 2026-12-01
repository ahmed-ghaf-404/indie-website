import test from "node:test";
import assert from "node:assert/strict";
import {
  formatPostDate,
  groupPostsByMonth,
} from "../src/lib/journal-content.js";

test("calendar dates do not shift with timezone", () => {
  assert.equal(formatPostDate("2026-02-20"), "February 20, 2026");
  assert.equal(formatPostDate("2025-12-31"), "December 31, 2025");
});

test("groups an unsorted collection by ascending year and month without mutation", () => {
  const posts = [
    { slug: "a", date: "2025-12-31" },
    { slug: "b", date: "2026-01-01" },
    { slug: "c", date: "2026-02-20" },
    { slug: "d", date: "2026-02-19" },
  ];
  const groups = groupPostsByMonth(posts);
  assert.deepEqual(
    groups.map((group) => group.year),
    ["2025", "2026"],
  );
  assert.deepEqual(
    groups[1].months.map((month) => month.label),
    ["January", "February"],
  );
  assert.deepEqual(
    groups[1].months[1].posts.map((post) => post.slug),
    ["d", "c"],
  );
  assert.equal(posts[0].slug, "a");
});

test("empty journal has an empty archive", () => {
  assert.deepEqual(groupPostsByMonth([]), []);
});
