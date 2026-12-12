import { type FormEvent, type ReactNode, useEffect, useRef } from 'react';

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

  useEffect(() => {
    if (!dialog.current!.open) dialog.current!.showModal();
  }, []);

  async function handleSubmit(submission: FormEvent<HTMLFormElement>) {
    submission.preventDefault();
    await action(new FormData(submission.currentTarget));
    onDone();
    dialog.current!.close();
  }

  return (
    <dialog ref={dialog} aria-labelledby="action-title" onClose={onClose}>
      <h2 id="action-title">{title}</h2>
      <form onSubmit={handleSubmit}>
        {children}
        <button type="button" onClick={() => dialog.current!.close()}>
          Cancel
        </button>
        <button type="submit">{submitLabel}</button>
      </form>
    </dialog>
  );
}
