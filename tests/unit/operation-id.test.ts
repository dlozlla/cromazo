import { expect, test } from "vitest";
import { operationId } from "../../application/operation-id";

test("uses a native UUID when available", () => {
  expect(operationId()).toMatch(/^[a-f0-9-]{36}$/);
});

test("creates separate local operation IDs without randomUUID", () => {
  const source = {
    getRandomValues: globalThis.crypto.getRandomValues.bind(globalThis.crypto),
  };
  const id = operationId(source);
  expect(id).toMatch(/^[a-f0-9]{32}$/);
  expect(operationId(source)).not.toBe(id);
});
