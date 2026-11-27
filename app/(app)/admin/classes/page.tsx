"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Users } from "lucide-react";
import { apiGet, apiPost } from "@/lib/api-client";
import { useDirectory } from "@/lib/hooks/use-directory";
import { formatDateTime } from "@/lib/time";
import type { Class, Profile } from "@/lib/types";
import {
  Alert,
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  PageHeader,
  Spinner,
} from "@/components/ui/core";
import { Field, Input, Select, Textarea } from "@/components/ui/form";
import { Modal } from "@/components/ui/overlay";

type Person = Profile & { tutor?: { status: string } | null };

export default function AdminClassesPage() {
  const classes = useQuery({
    queryKey: ["classes"],
    queryFn: () => apiGet<{ classes: Class[] }>("/api/classes"),
  });
  const people = useQuery({
    queryKey: ["admin-people"],
    queryFn: () => apiGet<{ people: Person[] }>("/api/admin/people"),
  });
  const directory = useDirectory();
  const [createOpen, setCreateOpen] = useState(false);
  const [enrollClass, setEnrollClass] = useState<Class | null>(null);

  if (classes.isLoading) return <Spinner className="mt-16" />;
  const list = classes.data?.classes ?? [];

  return (
    <>
      <PageHeader
        title="Classes"
        subtitle="Group students into classes with an assigned tutor and an adult supervisor — class resources follow automatically."
        action={
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" /> Create class
          </Button>
        }
      />
      <div className="grid gap-5 sm:grid-cols-2">
        {list.map((c) => (
          <Card key={c.id}>
            <CardHeader
              title={c.name}
              subtitle={`${c.subject} · ${c.level}`}
              action={
                <Button size="sm" variant="secondary" onClick={() => setEnrollClass(c)}>
                  <Users className="h-3.5 w-3.5" /> Enroll
                </Button>
              }
            />
            <CardBody className="space-y-2 text-sm">
              {c.description && <p className="text-slate-600">{c.description}</p>}
              <p className="text-xs text-slate-500">
                Tutor: {directory.nameFor(c.tutor_id) ?? "Unassigned"} · Supervisor:{" "}
                {directory.nameFor(c.supervisor_id) ?? "None"}
              </p>
              <Badge>{formatDateTime(c.created_at)}</Badge>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {c.curriculum_tag && <Badge tone="violet">{c.curriculum_tag}</Badge>}
                <Badge tone={c.status === "active" ? "green" : "neutral"}>{c.status}</Badge>
              </div>
            </CardBody>
          </Card>
        ))}
      </div>
      {createOpen && (
        <CreateClassModal
          people={people.data?.people ?? []}
          onClose={() => setCreateOpen(false)}
        />
      )}
      {enrollClass && (
        <EnrollModal
          klass={enrollClass}
          people={people.data?.people ?? []}
          onClose={() => setEnrollClass(null)}
        />
      )}
    </>
  );
}

function CreateClassModal({
  people,
  onClose,
}: {
  people: Person[];
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const tutors = people.filter(
    (p) => p.role === "tutor" && p.tutor?.status === "active",
  );
  const admins = people.filter((p) => p.role === "admin");
  const [form, setForm] = useState({
    name: "",
    subject: "English",
    level: "",
    curriculum_tag: "",
    description: "",
    tutor_id: "",
    supervisor_id: "",
  });
  const mutation = useMutation({
    mutationFn: () =>
      apiPost("/api/classes", {
        ...form,
        curriculum_tag: form.curriculum_tag || null,
        description: form.description || null,
        tutor_id: form.tutor_id || null,
        supervisor_id: form.supervisor_id || null,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["classes"] });
      onClose();
    },
  });
  return (
    <Modal open onClose={onClose} title="Create a class" wide>
      <div className="space-y-3">
        <Field label="Class name" required>
          <Input
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="e.g. Ethiopia cohort — Level 4 English"
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Subject" required>
            <Select
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
            >
              {["English", "Math", "Science", "Other"].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </Select>
          </Field>
          <Field label="Level" required>
            <Input
              value={form.level}
              onChange={(e) => setForm({ ...form, level: e.target.value })}
              placeholder="e.g. Level 4 or Grade 9"
            />
          </Field>
        </div>
        <Field label="Curriculum tag" hint="Used to match class resources">
          <Input
            value={form.curriculum_tag}
            onChange={(e) => setForm({ ...form, curriculum_tag: e.target.value })}
            placeholder="e.g. Ethiopia Curriculum"
          />
        </Field>
        <Field label="Description">
          <Textarea
            rows={2}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Tutor">
            <Select
              value={form.tutor_id}
              onChange={(e) => setForm({ ...form, tutor_id: e.target.value })}
            >
              <option value="">Unassigned</option>
              {tutors.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.full_name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Adult supervisor">
            <Select
              value={form.supervisor_id}
              onChange={(e) => setForm({ ...form, supervisor_id: e.target.value })}
            >
              <option value="">None</option>
              {admins.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.full_name}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        {mutation.isError && (
          <Alert tone="danger">{(mutation.error as Error).message}</Alert>
        )}
        <Button
          className="w-full"
          disabled={!form.name.trim() || !form.level.trim()}
          loading={mutation.isPending}
          onClick={() => mutation.mutate()}
        >
          Create class
        </Button>
      </div>
    </Modal>
  );
}

function EnrollModal({
  klass,
  people,
  onClose,
}: {
  klass: Class;
  people: Person[];
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const students = people.filter((p) => p.role === "student");
  const [studentId, setStudentId] = useState("");
  const mutation = useMutation({
    mutationFn: () => apiPost(`/api/classes/${klass.id}`, { student_id: studentId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["class", klass.id] });
      onClose();
    },
  });
  return (
    <Modal open onClose={onClose} title={`Enroll a student — ${klass.name}`}>
      <div className="space-y-3">
        <Field label="Student" required>
          <Select value={studentId} onChange={(e) => setStudentId(e.target.value)}>
            <option value="">Choose a student…</option>
            {students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.full_name}
              </option>
            ))}
          </Select>
        </Field>
        {mutation.isError && (
          <Alert tone="danger">{(mutation.error as Error).message}</Alert>
        )}
        <Button
          className="w-full"
          disabled={!studentId}
          loading={mutation.isPending}
          onClick={() => mutation.mutate()}
        >
          Enroll student
        </Button>
      </div>
    </Modal>
  );
}
