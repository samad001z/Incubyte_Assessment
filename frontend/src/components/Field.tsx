import type { ComponentProps } from 'react';

export function Field({ label, name, ...input }: ComponentProps<'input'> & { label: string; name: string }) {
  return (
    <div className="grid gap-2">
      <label htmlFor={name} className="text-sm font-medium">
        {label}
      </label>
      <input id={name} name={name} {...input} className="h-12 w-full border border-rail bg-aisle px-3.5 text-base" />
    </div>
  );
}
