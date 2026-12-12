import { type FormEvent, type ReactNode, useEffect, useRef, useState } from 'react';

type ActionDialogProps = {
  title: string;
  submitLabel: string;
  action: (data: FormData) => Promise<unknown>;
  onDone: () => void;
  onClose: () => void;
  children: ReactNode;
};

/** A small dialog that runs one action, then closes. */
export function ActionDialog({ title, submitLabel, action, onDone, onClose, children }: ActionDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!dialog.current!.open) dialog.current!.showModal();
  }, []);

  async function handleSubmit(submission: FormEvent<HTMLFormElement>) {
    submission.preventDefault();
    setError('');
    setPending(true);
    try {
      await action(new FormData(submission.currentTarget));
      onDone();
      dialog.current!.close();
    } catch (failure) {
      setError((failure as Error).message);
      setPending(false);
    }
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby="action-title"
      onClose={onClose}
      className="m-auto w-[min(26rem,calc(100vw-2rem))] border border-rail bg-house p-6 text-lamp backdrop:bg-house/90 sm:p-8"
    >
      <h2 id="action-title" className="font-poster text-5xl leading-[0.92] uppercase">
        {title}
      </h2>
      <form onSubmit={handleSubmit} className="mt-4 grid gap-5">
        {children}

        {/* Space is kept for the message so the buttons do not jump when it appears. */}
        <div className="-my-2 min-h-5 text-sm text-red-300">{error && <p role="alert">{error}</p>}</div>

        {/* Cancel comes first so it, not the action, has focus when a dialog has no fields. */}
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() => dialog.current!.close()}
            className="h-12 px-5 text-dust transition-colors hover:text-lamp"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={pending}
            className="h-12 bg-velvet px-6 font-semibold transition-colors hover:bg-velvet-deep active:translate-y-px disabled:cursor-wait disabled:bg-aisle disabled:text-dust"
          >
            {submitLabel}
          </button>
        </div>
      </form>
    </dialog>
  );
}
