import { act, cleanup, fireEvent, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useSessionTimeout } from "./useSessionTimeout";

const mocks = vi.hoisted(() => ({
  navigate: vi.fn(),
  signOut: vi.fn(),
  getSession: vi.fn(),
  authListener: undefined as undefined | ((event: string) => void),
}));
vi.mock("react-router-dom", () => ({ useNavigate: () => mocks.navigate }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    auth: {
      getSession: mocks.getSession,
      signOut: mocks.signOut,
      onAuthStateChange: (listener: (event: string) => void) => {
        mocks.authListener = listener;
        return { data: { subscription: { unsubscribe: vi.fn() } } };
      },
    },
    from: () => ({ update: () => ({ eq: () => ({ eq: vi.fn() }) }) }),
  },
}));

const now = Date.parse("2026-12-10T15:00:00Z");
const minute = 60_000;
function seed(idleAge: number, sessionAge = minute) {
  localStorage.setItem("recouply_last_activity", String(now - idleAge));
  localStorage.setItem("recouply_session_start", String(now - sessionAge));
}
async function tick(ms = 1000) {
  await act(async () => { await vi.advanceTimersByTimeAsync(ms); });
}

describe("session timeout stability", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(now);
    localStorage.clear();
    vi.clearAllMocks();
    mocks.getSession.mockResolvedValue({ data: { session: { user: { id: "fake-user" } } } });
    mocks.signOut.mockResolvedValue({ error: null });
  });
  afterEach(() => { cleanup(); vi.useRealTimers(); });

  it("expires at 30 minutes and cannot be dismissed by pointer, touch or keyboard activity", async () => {
    seed(30 * minute - 2000);
    const { result } = renderHook(() => useSessionTimeout());
    await tick();
    expect(result.current.isWarningVisible).toBe(false);
    await tick();
    expect(result.current.isWarningVisible).toBe(true);
    for (const event of ["mousemove", "touchstart", "keydown"]) {
      act(() => { fireEvent(document, new Event(event)); });
      expect(result.current.isWarningVisible).toBe(true);
    }
  });

  it("keeps the 12-hour hard limit despite activity and repeated sign-in notifications", async () => {
    seed(0, 12 * 60 * minute - 2000);
    const { result } = renderHook(() => useSessionTimeout());
    await tick();
    act(() => { mocks.authListener?.("SIGNED_IN"); });
    await tick();
    expect(result.current.isWarningVisible).toBe(true);
    act(() => { fireEvent.mouseMove(document); });
    await tick();
    expect(result.current.isWarningVisible).toBe(true);
  });

  it("does not revive an expired session when another tab records activity", async () => {
    seed(30 * minute - 1000);
    const { result } = renderHook(() => useSessionTimeout());
    await tick();
    expect(result.current.isWarningVisible).toBe(true);
    act(() => { window.dispatchEvent(new StorageEvent("storage", {
      key: "recouply_last_activity", newValue: String(Date.now()),
    })); });
    expect(result.current.isWarningVisible).toBe(true);
  });

  it("keeps the expired dialog visible during sign-out and navigates only once", async () => {
    seed(30 * minute - 1000);
    let finish: (() => void) | undefined;
    mocks.signOut.mockImplementation(() => new Promise<{ error: null }>((resolve) => {
      finish = () => resolve({ error: null });
    }));
    const { result } = renderHook(() => useSessionTimeout());
    await tick();
    act(() => { result.current.extendSession(); result.current.extendSession(); });
    expect(result.current.isWarningVisible).toBe(true);
    expect(mocks.signOut).toHaveBeenCalledTimes(1);
    await tick(3000);
    expect(result.current.isWarningVisible).toBe(true);
    await act(async () => { finish?.(); });
    expect(mocks.navigate).toHaveBeenCalledExactlyOnceWith("/login", { replace: true });
  });

  it("preserves expired timestamps across a page reload", async () => {
    seed(31 * minute);
    const { result } = renderHook(() => useSessionTimeout());
    await tick();
    expect(result.current.isWarningVisible).toBe(true);
  });

  it("keeps the dialog open and permits retry if sign-out fails", async () => {
    seed(30 * minute - 1000);
    mocks.signOut.mockResolvedValueOnce({ error: new Error("offline") });
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const { result } = renderHook(() => useSessionTimeout());
    await tick();
    await act(async () => { await result.current.extendSession(); });
    expect(result.current.isWarningVisible).toBe(true);
    expect(mocks.navigate).not.toHaveBeenCalled();
    await act(async () => { await result.current.extendSession(); });
    expect(mocks.signOut).toHaveBeenCalledTimes(2);
    expect(mocks.navigate).toHaveBeenCalledExactlyOnceWith("/login", { replace: true });
    log.mockRestore();
  });
});