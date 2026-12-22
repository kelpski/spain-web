import { cloneElement, useId, type ReactElement, type ReactNode } from "react";

/** Label, hint and error wired to the control, so assistive technology reads all three. */
export function Field({ label, optional, hint, error, children, className }: {
  label: ReactNode; optional?: string; hint?: ReactNode; error?: string; children: ReactElement<{ id?: string; "aria-describedby"?: string; "aria-invalid"?: boolean }>; className?: string;
}) {
  const id = useId();
  const described = [hint && `${id}-h`, error && `${id}-e`].filter(Boolean).join(" ") || undefined;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-[15px] font-semibold">
        {label}{optional && <span className="font-normal text-muted"> ({optional})</span>}
      </label>
      {cloneElement(children, { id, "aria-describedby": described, "aria-invalid": error ? true : undefined })}
      {hint && <p id={`${id}-h`} className="mt-1.5 text-sm text-muted">{hint}</p>}
      {error && <p id={`${id}-e`} className="mt-1.5 text-sm font-semibold text-danger">{error}</p>}
    </div>
  );
}
