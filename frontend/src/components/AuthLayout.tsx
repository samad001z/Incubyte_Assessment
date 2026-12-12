import type { FormEventHandler, ReactNode } from 'react';
import { Auditorium } from './Auditorium';

type AuthLayoutProps = {
  title: string;
  intro: string;
  submitLabel: string;
  pendingLabel: string;
  pending: boolean;
  error: string;
  onSubmit: FormEventHandler<HTMLFormElement>;
  children: ReactNode;
  footer: ReactNode;
};

export function AuthLayout({
  title,
  intro,
  submitLabel,
  pendingLabel,
  pending,
  error,
  onSubmit,
  children,
  footer,
}: AuthLayoutProps) {
  return (
    <main className="grid min-h-dvh grid-rows-[38dvh_1fr] md:grid-cols-[minmax(23rem,2fr)_3fr] md:grid-rows-1">
      <Auditorium rolling={pending} className="size-full md:sticky md:top-0 md:order-last md:h-dvh md:mask-l-from-90%" />

      <div className="flex flex-col px-6 pt-6 pb-10 md:px-10 md:py-12 lg:px-14">
        <p className="font-poster text-3xl uppercase">Matinee Row</p>

        <div className="mt-8 w-full max-w-sm md:my-auto md:pt-8">
          <h1 className="font-poster text-7xl leading-[0.9] text-balance uppercase lg:tall:text-8xl">{title}</h1>
          <p className="mt-4 text-pretty text-dust">{intro}</p>

          <form onSubmit={onSubmit} className="mt-8 grid gap-5">
            {children}
            {/* Space is kept for the message so the form does not jump when it appears. */}
            <div className="-my-2 min-h-5 text-sm text-red-300">{error && <p role="alert">{error}</p>}</div>
            <button
              type="submit"
              disabled={pending}
              className="h-12 bg-velvet font-semibold transition-colors hover:bg-velvet-deep active:translate-y-px disabled:cursor-wait disabled:bg-aisle disabled:text-dust"
            >
              {pending ? pendingLabel : submitLabel}
            </button>
          </form>

          <p className="mt-6 text-sm text-dust">{footer}</p>
        </div>
      </div>
    </main>
  );
}
