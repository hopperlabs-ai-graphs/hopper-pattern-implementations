import test from "node:test";
import assert from "node:assert/strict";
import { canonicalJson, validateManifest } from "../packages/contracts/src/index.mjs";
import { OperationRegistry } from "../packages/orchestration-runtime/src/index.mjs";

test("release manifests require immutable commits", () => {
  const manifest = { schemaVersion: "hopper.pattern-implementation-release.v1", implementationId: "implementation:test", name: "Test implementation", primarySubject: { kind: "pattern", id: "pattern:test" }, relatedSubjects: [], level: "poc", status: "qualified", repository: { provider: "github", url: "https://github.com/example/test", commit: "SELF", subdirectory: "patterns/test", license: "Apache-2.0" }, entrypoints: {}, artifacts: {}, capabilities: [], verification: [], limitations: [] };
  assert.throws(() => validateManifest(manifest), /immutable/);
  assert.doesNotThrow(() => validateManifest(manifest, { allowSelf: true }));
});

test("canonicalJson and OperationRegistry.discover use deterministic UTF-16 codepoint ordering", () => {
  // '-' (45) < 'a' (97) and '_' (95) < 'a' (97) in UTF-16 codepoints, unlike locale collation.
  assert.equal(canonicalJson({ a_1: 1, "a-1": 2 }), '{"a-1":2,"a_1":1}');
  const registry = new OperationRegistry([
    { name: "op_two", description: "shared query term", inputSchema: {}, execute: async () => ({}) },
    { name: "op-one", description: "shared query term", inputSchema: {}, execute: async () => ({}) },
  ]);
  assert.deepEqual(
    registry.discover("shared", ["op_two", "op-one"], 2).map((item) => item.name),
    ["op-one", "op_two"],
  );
});
