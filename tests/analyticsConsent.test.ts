import { beforeEach, describe, expect, test } from "bun:test";
import { canTrack, onConsentChange, readChoice, saveChoices } from "../src/lib/consent";

const entries = new Map<string, string>();
const signals: unknown[][] = [];
const events = new EventTarget();

beforeEach(() => {
  entries.clear();
  signals.length = 0;
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: {
    getItem: (key: string) => entries.get(key) ?? null,
    setItem: (key: string, value: string) => entries.set(key, value),
  } });
  Object.defineProperty(globalThis, "window", { configurable: true, value: {
    consentAskEverywhere: true,
    gtag: (...args: unknown[]) => signals.push(args),
    dispatchEvent: events.dispatchEvent.bind(events),
    addEventListener: events.addEventListener.bind(events),
    removeEventListener: events.removeEventListener.bind(events),
  } });
  Object.defineProperty(globalThis, "navigator", { configurable: true, value: { globalPrivacyControl: false } });
});

describe("analytics permission", () => {
  test("does not capture before a visitor chooses", async () => {
    expect(readChoice("analytics")).toBeNull();
    expect(await canTrack("analytics")).toBe(false);
  });
  test("acceptance permits analytics without granting advertising", async () => {
    saveChoices({ analytics: "granted" });
    expect(await canTrack("analytics")).toBe(true);
    expect(await canTrack("advertising")).toBe(false);
  });
  test("withdrawal immediately denies capture and notifies listeners", async () => {
    saveChoices({ analytics: "granted" });
    let changes = 0;
    const unsubscribe = onConsentChange(() => { changes += 1; });
    saveChoices({ analytics: "denied" });
    unsubscribe();
    expect(changes).toBe(1);
    expect(await canTrack("analytics")).toBe(false);
    expect(signals.at(-1)).toEqual(["consent", "update", { analytics_storage: "denied" }]);
  });
  test("browser privacy signal overrides a stored acceptance", async () => {
    saveChoices({ analytics: "granted" });
    Object.defineProperty(globalThis, "navigator", { configurable: true, value: { globalPrivacyControl: true } });
    expect(readChoice("analytics")).toBe("denied");
    expect(await canTrack("analytics")).toBe(false);
  });
});