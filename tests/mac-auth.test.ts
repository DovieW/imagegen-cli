import { expect, test } from "bun:test";
import { macCredentialStore } from "../src/auth";

test("Keychain stores per-provider data and removes empty entries", async () => {
  const entries = new Map<string, string>();
  const store = macCredentialStore({
    async get({ service, name }) {
      return entries.get(service + "/" + name) ?? null;
    },
    async set({ service, name, value }) {
      entries.set(service + "/" + name, value);
    },
    async delete({ service, name }) {
      return entries.delete(service + "/" + name);
    },
  });
  expect(await store.read("openai")).toEqual({});
  await store.write("openai", { key: "example" });
  await store.write("microsoft", { endpoint: "https://example.org" });
  expect((await store.read("openai")).key).toBe("example");
  await store.write("openai", {});
  expect(entries.has("imagegen-cli/openai")).toBe(false);
  expect((await store.read("microsoft")).endpoint).toBe("https://example.org");
  entries.set("imagegen-cli/openai", "invalid");
  await expect(store.read("openai")).rejects.toThrow(
    "Invalid imagegen Keychain entry",
  );
});
