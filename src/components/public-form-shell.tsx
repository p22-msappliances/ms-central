"use client";

import { useActionState } from "react";
import { 
  TextInput, 
  Textarea, 
  Stack, 
  Group, 
  Text, 
  Alert,
  ThemeIcon,
  Select,
  Title
} from "@mantine/core";
import { IconCheck, IconAlertCircle, IconForms } from "@tabler/icons-react";
import { submitPublicFormAction } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { idleActionState } from "@/lib/action-state";
import { type SheetForm } from "@/lib/types";

export function PublicFormShell({ form }: { form: SheetForm }) {
  const [state, formAction, pending] = useActionState(submitPublicFormAction, idleActionState);

  if (state.status === "success") {
    return (
      <Card className="border-[color:var(--border)] bg-[color:var(--card)]">
        <CardContent className="pt-8 text-center">
          <ThemeIcon color="lime" size={80} radius="xl" mb="xl" variant="light" className="mx-auto">
            <IconCheck size={48} />
          </ThemeIcon>
          <Title order={2} c="lime.9" fw={800} className="tracking-tight">Submission Successful</Title>
          <Text c="dimmed" mt="md" size="lg">
            {state.message}
          </Text>
          <Button 
            className="mt-10" 
            variant="outline" 
            size="lg"
            onClick={() => window.location.reload()}
          >
            Submit another response
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden shadow-xl">
      <CardHeader className="bg-[linear-gradient(140deg,rgba(20,45,28,0.94),rgba(17,78,86,0.86))] p-8 text-white">
        <div className="flex items-center gap-3 mb-4">
          <ThemeIcon size="lg" radius="xl" variant="white" color="lime">
            <IconForms size={20} />
          </ThemeIcon>
          <Text size="sm" tt="uppercase" style={{ letterSpacing: "1.5px" }} fw={600} className="opacity-80">
            Form Submission
          </Text>
        </div>
        <CardTitle className="text-3xl font-bold">{form.name}</CardTitle>
        <CardDescription className="text-white/80 mt-2">
          {form.description || "Please fill out the form below to submit your information."}
        </CardDescription>
      </CardHeader>
      <CardContent className="p-8">
        <form action={formAction}>
          <input name="sheetId" type="hidden" value={form.sheet_id} />
          
          <Stack gap="lg">
            {form.fields.map((field) => {
              if (field.key === "notes" || field.key.includes("description") || field.key.includes("comment")) {
                return (
                  <Textarea
                    key={field.key}
                    label={field.label}
                    name={field.key}
                    placeholder={`Enter ${field.label.toLowerCase()}`}
                    required={field.required}
                    minRows={3}
                    autosize
                  />
                );
              }

              if (field.key === "status") {
                return (
                  <Select
                    key={field.key}
                    label={field.label}
                    name={field.key}
                    data={["On Track", "At Risk", "Blocked", "Planned"]}
                    defaultValue="Planned"
                    required={field.required}
                  />
                );
              }

              if (field.key === "health") {
                return (
                  <Select
                    key={field.key}
                    label={field.label}
                    name={field.key}
                    data={["Healthy", "Watching", "Escalated"]}
                    defaultValue="Healthy"
                    required={field.required}
                  />
                );
              }

              return (
                <TextInput
                  key={field.key}
                  label={field.label}
                  name={field.key}
                  placeholder={`Enter ${field.label.toLowerCase()}`}
                  required={field.required}
                />
              );
            })}

            {state.status === "error" && (
              <Alert color="red" icon={<IconAlertCircle size={16} />} title="Submission Error">
                {state.message}
              </Alert>
            )}

            <Group justify="flex-end" mt="xl">
              <Button disabled={pending} type="submit" size="lg" className="px-12">
                {pending ? "Submitting..." : "Submit Form"}
              </Button>
            </Group>
          </Stack>
        </form>
      </CardContent>
    </Card>
  );
}
