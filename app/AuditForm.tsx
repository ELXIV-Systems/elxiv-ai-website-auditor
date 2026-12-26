"use client";

import { useActionState } from "react";
import { auditTitle, type AuditState } from "./actions";

const initialState: AuditState = { url: "" };

export default function AuditForm() {
  const [state, formAction, isPending] = useActionState(
    auditTitle,
    initialState,
  );

  return (
    <div className="space-y-4">
      <form action={formAction} className="flex flex-col gap-2 sm:flex-row">
        <input
          name="url"
          type="text"
          required
          defaultValue={state.url}
          placeholder="https://example.com"
          aria-label="Page address"
          className="flex-1 rounded border px-3 py-2"
        />
        <button
          type="submit"
          disabled={isPending}
          className="rounded border px-4 py-2 disabled:opacity-50"
        >
          {isPending ? "Checking..." : "Check"}
        </button>
      </form>

      <div aria-live="polite">
        {!isPending && state.error && <p role="alert">{state.error}</p>}

        {!isPending && state.result && (
          <>
            {state.result.pageTitle && <p>Title: {state.result.pageTitle}</p>}
            {state.result.findings.map((finding) => (
              <div key={finding.title}>
                <h2 className="font-semibold">
                  {finding.title} ({finding.severity})
                </h2>
                <p>{finding.evidence}</p>
                <p>{finding.fix}</p>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}
