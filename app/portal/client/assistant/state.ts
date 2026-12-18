/*
  The form's starting state.

  It lives here, not in actions.ts, because a "use server" module may only
  export async functions. A plain value exported from one becomes a server
  reference rather than the value itself, and the form then starts with
  something that is not an object at all.
*/
export type AskResult = { error?: string; runId?: string };

export const initialAskState: AskResult = {};
