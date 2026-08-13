import { useState } from "react";
import { createConference } from "wasp/client/operations";
import { Dialog } from "../../shared/components/Dialog";
import { Icon } from "../../shared/components/Icon";
import { STAGES } from "../stages";

export function AddConferenceDialog() {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);

    try {
      await createConference({
        name: String(form.get("name")),
        organization: String(form.get("organization")),
        location: String(form.get("location")),
        dates: String(form.get("dates")),
        stage: String(form.get("stage")),
      });
      setOpen(false);
      setError(null);
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Could not add the congress.",
      );
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="bg-brand-900 hover:bg-brand-800 ml-2 inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-semibold text-white"
      >
        <Icon name="plus" className="size-4" />
        Add congress
      </button>

      {open && (
        <Dialog open={open} onClose={() => setOpen(false)}>
          <form
            onSubmit={handleSubmit}
            className="flex w-[28rem] flex-col gap-4 rounded-xl border border-neutral-200 bg-white p-6"
          >
            <h2 className="text-lg font-semibold">Add a congress</h2>

            <Field name="name" label="Name" placeholder="ESMO Congress 2026" />
            <Field
              name="organization"
              label="Society"
              placeholder="European Society for Medical Oncology"
            />
            <Field name="location" label="Location" placeholder="Madrid, ES" />
            <Field
              name="dates"
              label="Dates"
              placeholder="23–27 Oct 2026"
              required={false}
            />

            <div className="flex flex-col gap-1">
              <label htmlFor="stage" className="label">
                Stage
              </label>
              <select
                id="stage"
                name="stage"
                defaultValue={STAGES[0]}
                className="rounded-md border border-neutral-300 bg-white px-3 py-2"
              >
                {STAGES.map((stage) => (
                  <option key={stage} value={stage}>
                    {stage}
                  </option>
                ))}
              </select>
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-md px-4 py-2 text-sm font-semibold text-neutral-700 hover:bg-neutral-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-brand-900 hover:bg-brand-800 rounded-md px-4 py-2 text-sm font-semibold text-white"
              >
                Add congress
              </button>
            </div>
          </form>
        </Dialog>
      )}
    </>
  );
}

function Field({
  name,
  label,
  placeholder,
  required = true,
}: {
  name: string;
  label: string;
  placeholder: string;
  required?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={name} className="label">
        {label}
      </label>
      <input
        id={name}
        name={name}
        placeholder={placeholder}
        required={required}
        className="rounded-md border border-neutral-300 bg-white px-3 py-2"
      />
    </div>
  );
}
