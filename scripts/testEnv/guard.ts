// Tripwire for the isolated test copy: refuses to run against the live backend.
export const PRODUCTION_PROJECT_REF = "kguurazunazhhrhasahd";

export interface TestEnvironment {
  projectRef: string;
  emailSink: string;
}

export function assertIsolatedEnvironment(env: Record<string, string | undefined>): TestEnvironment {
  const projectRef = env.TEST_PROJECT_REF?.trim();
  const url = env.TEST_SUPABASE_URL?.trim() ?? "";
  const emailSink = env.TEST_EMAIL_SINK?.trim();
  if (!projectRef) throw new Error("Refusing to run: TEST_PROJECT_REF is not set.");
  if (projectRef === PRODUCTION_PROJECT_REF || url.includes(PRODUCTION_PROJECT_REF)) {
    throw new Error("Refusing to run: the target is the live Recouply.ai backend.");
  }
  if (url && !url.includes(projectRef)) throw new Error("Refusing to run: TEST_SUPABASE_URL does not match TEST_PROJECT_REF.");
  if (!emailSink || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(emailSink)) {
    throw new Error("Refusing to run: TEST_EMAIL_SINK must be a test inbox address.");
  }
  return { projectRef, emailSink };
}
