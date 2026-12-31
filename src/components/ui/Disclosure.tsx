import * as React from "react";

/** Height-animated panel. Closed content is inert, so it is skipped by Tab. */
export function Disclosure({
  open,
  id,
  children,
}: {
  open: boolean;
  id: string;
  children: React.ReactNode;
}) {
  return (
    <div id={id} className="disclosure" data-open={open} inert={!open}>
      <div>{children}</div>
    </div>
  );
}
