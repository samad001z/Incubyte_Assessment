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
    <dialog ref={dialog} aria-labelledby="action-title" onClose={onClose}>
      <h2 id="action-title">{title}</h2>
      <form onSubmit={handleSubmit}>
        {children}
        {error && <p role="alert">{error}</p>}
        <button type="button" onClick={() => dialog.current!.close()}>
          Cancel
        </button>
        <button type="submit" disabled={pending}>{submitLabel}</button>
      </form>
    </dialog>
  );
}
