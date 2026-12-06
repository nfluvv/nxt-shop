export type ActionResult<TError extends string = string, TData = void> =
  | (TData extends void ? { ok: true } : { ok: true; data: TData })
  | { ok: false; error: TError };

export const ok = { ok: true } as const;

export const fail = <const TError extends string>(error: TError) =>
  ({
    ok: false,
    error,
  }) as const;

export class ActionAbort<TError extends string> extends Error {
  constructor(public code: TError) {
    super(code);
  }
}
