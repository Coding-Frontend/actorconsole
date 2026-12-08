import type { ReactNode } from "react";

export function CatalogDetailHeader({
  children,
  actions,
}: {
  children: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start gap-x-7 gap-y-5">
      <div className="flex min-w-0 flex-[1_1_22rem] flex-col gap-5 sm:flex-row sm:items-start">
        {children}
      </div>
      {actions ? (
        <div className="flex w-full max-w-full flex-wrap items-center gap-2 sm:w-auto">
          {actions}
        </div>
      ) : null}
    </div>
  );
}
