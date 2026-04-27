import { notFound } from "next/navigation";
import { getFormById } from "@/lib/data";
import { PublicFormShell } from "@/components/public-form-shell";

export default async function PublicFormPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const form = await getFormById(id);

  if (!form || !form.is_public) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-[color:var(--accent)]/20 py-12 px-4">
      <div className="mx-auto max-w-xl">
        <PublicFormShell form={form} />
      </div>
    </main>
  );
}
