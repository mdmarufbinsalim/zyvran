import { errorMessage, fieldErrors } from '@zyvran/api-client';
import type { ActionResult } from '@zyvran/template-contract';

/** Runs an RTK Query mutation and turns errors into the template's ActionResult. */
export async function toResult(run: () => Promise<unknown>): Promise<ActionResult> {
  try {
    await run();
    return {};
  } catch (e) {
    const fe = fieldErrors(e);
    return { error: errorMessage(e), fieldErrors: Object.keys(fe).length ? fe : undefined };
  }
}
