"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import type { RecordCreate, RecordOut } from "@/types/api";

interface CandidateFormProps {
  onSubmit: (record: RecordCreate) => Promise<RecordOut>;
  initialValues?: Partial<RecordCreate>;
  submitLabel?: string;
  successTitle?: string;
  successAction?: ReactNode;
}

interface CandidateFormValues {
  full_name: string;
  email: string;
  phone: string;
  position: string;
  experience_years: string;
  linkedin_url: string;
  cv_url: string;
}

function createFormValues(
  initialValues: Partial<RecordCreate> = {},
): CandidateFormValues {
  return {
    full_name: initialValues.full_name ?? "",
    email: initialValues.email ?? "",
    phone: initialValues.phone ?? "",
    position: initialValues.position ?? "",
    experience_years:
      initialValues.experience_years === undefined
        ? ""
        : String(initialValues.experience_years),
    linkedin_url: initialValues.linkedin_url ?? "",
    cv_url: initialValues.cv_url ?? "",
  };
}

function FormField({
  id,
  label,
  required = false,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="flex items-center gap-2 text-sm font-medium text-zinc-800"
      >
        {label}
        {required ? (
          <span className="text-emerald-800" aria-hidden="true">
            *
          </span>
        ) : (
          <span className="text-xs font-normal text-zinc-500">Opcional</span>
        )}
      </label>
      {children}
    </div>
  );
}

const inputClassName =
  "mt-2 h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-950 outline-none transition focus:border-emerald-800 focus:ring-2 focus:ring-emerald-800/15 disabled:bg-zinc-100";

export function CandidateForm({
  onSubmit,
  initialValues,
  submitLabel = "Registrar candidatura",
  successTitle = "Candidatura registrada",
  successAction,
}: CandidateFormProps) {
  const [values, setValues] = useState(() => createFormValues(initialValues));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [savedRecord, setSavedRecord] = useState<RecordOut | null>(null);

  function updateField(field: keyof CandidateFormValues, value: string) {
    setValues((currentValues) => ({ ...currentValues, [field]: value }));
    setErrorMessage(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    const requiredValues = [
      values.full_name,
      values.email,
      values.phone,
      values.position,
      values.experience_years,
    ];

    if (requiredValues.some((value) => value.trim() === "")) {
      setErrorMessage("Completa los campos obligatorios.");
      return;
    }

    const experienceYears = Number(values.experience_years);
    if (!Number.isFinite(experienceYears)) {
      setErrorMessage("Revisa el valor de años de experiencia.");
      return;
    }

    const record: RecordCreate = {
      full_name: values.full_name,
      email: values.email,
      phone: values.phone,
      position: values.position,
      experience_years: experienceYears,
      linkedin_url: values.linkedin_url || null,
      cv_url: values.cv_url || null,
    };

    setIsSubmitting(true);
    try {
      setSavedRecord(await onSubmit(record));
    } catch {
      setErrorMessage(
        "No se pudo guardar la candidatura. Los datos se conservaron; inténtalo de nuevo.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function resetForm() {
    setValues(createFormValues());
    setSavedRecord(null);
    setErrorMessage(null);
  }

  if (savedRecord) {
    return (
      <section
        className="rounded-md border border-emerald-900/15 bg-white p-6 shadow-sm sm:p-8"
        role="status"
      >
        <p className="text-xs font-semibold uppercase text-emerald-900">
          People &amp; Talent
        </p>
        <h2 className="mt-3 text-2xl font-semibold text-zinc-950">
          {successTitle}
        </h2>
        <p className="mt-2 text-sm text-zinc-600">
          {savedRecord.full_name}
        </p>
        {successAction ?? (
          <button
            className="mt-7 min-h-11 rounded-md bg-emerald-900 px-5 text-sm font-medium text-white transition hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-900"
            onClick={resetForm}
            type="button"
          >
            Crear otra candidatura
          </button>
        )}
      </section>
    );
  }

  return (
    <form
      className="rounded-md border border-zinc-200 bg-white p-5 shadow-sm sm:p-8"
      onSubmit={handleSubmit}
    >
      <div className="grid gap-x-5 gap-y-6 sm:grid-cols-2">
        <FormField id="full_name" label="Nombre completo" required>
          <input
            autoComplete="name"
            className={inputClassName}
            disabled={isSubmitting}
            id="full_name"
            name="full_name"
            onChange={(event) => updateField("full_name", event.target.value)}
            required
            value={values.full_name}
          />
        </FormField>

        <FormField id="email" label="Correo electrónico" required>
          <input
            autoComplete="email"
            className={inputClassName}
            disabled={isSubmitting}
            id="email"
            name="email"
            onChange={(event) => updateField("email", event.target.value)}
            required
            type="email"
            value={values.email}
          />
        </FormField>

        <FormField id="phone" label="Teléfono" required>
          <input
            autoComplete="tel"
            className={inputClassName}
            disabled={isSubmitting}
            id="phone"
            name="phone"
            onChange={(event) => updateField("phone", event.target.value)}
            required
            type="tel"
            value={values.phone}
          />
        </FormField>

        <FormField id="position" label="Puesto" required>
          <input
            className={inputClassName}
            disabled={isSubmitting}
            id="position"
            name="position"
            onChange={(event) => updateField("position", event.target.value)}
            required
            value={values.position}
          />
        </FormField>

        <FormField
          id="experience_years"
          label="Años de experiencia"
          required
        >
          <input
            className={inputClassName}
            disabled={isSubmitting}
            id="experience_years"
            name="experience_years"
            onChange={(event) =>
              updateField("experience_years", event.target.value)
            }
            required
            step="any"
            type="number"
            value={values.experience_years}
          />
        </FormField>

        <FormField id="linkedin_url" label="LinkedIn">
          <input
            autoComplete="url"
            className={inputClassName}
            disabled={isSubmitting}
            id="linkedin_url"
            inputMode="url"
            name="linkedin_url"
            onChange={(event) => updateField("linkedin_url", event.target.value)}
            value={values.linkedin_url}
          />
        </FormField>

        <FormField id="cv_url" label="Enlace al CV">
          <input
            autoComplete="url"
            className={inputClassName}
            disabled={isSubmitting}
            id="cv_url"
            inputMode="url"
            name="cv_url"
            onChange={(event) => updateField("cv_url", event.target.value)}
            value={values.cv_url}
          />
        </FormField>
      </div>

      {errorMessage ? (
        <p className="mt-6 text-sm text-red-700" role="alert">
          {errorMessage}
        </p>
      ) : null}

      <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-zinc-200 pt-6">
        <button
          className="min-h-11 rounded-md bg-emerald-900 px-5 text-sm font-medium text-white transition hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-900 disabled:cursor-wait disabled:opacity-70"
          disabled={isSubmitting}
          type="submit"
        >
          {isSubmitting ? "Guardando..." : submitLabel}
        </button>
        <p className="text-sm text-zinc-600" aria-live="polite">
          {isSubmitting ? "Enviando candidatura..." : ""}
        </p>
      </div>
    </form>
  );
}