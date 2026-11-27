"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BookOpen, Filter, Headphones, ListChecks, PenLine, Plus, Search, Video, GraduationCap, ClipboardList } from "lucide-react";
import { apiGet, apiPost } from "@/lib/api-client";
import { useSession } from "@/lib/hooks/use-session";
import { formatDateTime } from "@/lib/time";
import type { Class, Resource, ResourceType } from "@/lib/types";
import {
  Badge,
  Button,
  Card,
  CardBody,
  EmptyState,
  PageHeader,
  Spinner,
} from "@/components/ui/core";
import { Input, Label, Checkbox, Select } from "@/components/ui/form";
import { Modal } from "@/components/ui/overlay";

const TYPE_LABELS: Record<ResourceType, string> = {
  lesson_material: "Lesson material",
  homework: "Homework",
  recording: "Recording",
  pronunciation_guide: "Pronunciation guide",
  class_note: "Class note",
  flashcards: "Flashcards",
  worksheet: "Worksheet",
};

const TYPE_ICONS: Record<ResourceType, React.ReactNode> = {
  lesson_material: <BookOpen className="h-5 w-5" />,
  homework: <ClipboardList className="h-5 w-5" />,
  recording: <Video className="h-5 w-5" />,
  pronunciation_guide: <Headphones className="h-5 w-5" />,
  class_note: <PenLine className="h-5 w-5" />,
  flashcards: <GraduationCap className="h-5 w-5" />,
  worksheet: <ListChecks className="h-5 w-5" />,
};

export default function ResourcesPage() {
  const { me } = useSession();
  const params = useSearchParams();
  const focusId = params.get("focus");
  const [q, setQ] = useState("");
  const [type, setType] = useState("");
  const [lowData, setLowData] = useState(false);
  const [clickedId, setClickedId] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);

  const resources = useQuery({
    queryKey: ["resources", "library", q, type, lowData],
    queryFn: () => {
      const p = new URLSearchParams();
      if (q) p.set("q", q);
      if (type) p.set("type", type);
      if (lowData) p.set("lowData", "1");
      return apiGet<{ resources: Resource[] }>(`/api/resources?${p.toString()}`);
    },
  });
  const classes = useQuery({
    queryKey: ["classes"],
    queryFn: () => apiGet<{ classes: Class[] }>("/api/classes"),
  });

  const detail: Resource | null =
    (clickedId ?? focusId) != null
      ? ((resources.data?.resources ?? []).find(
          (r) => r.id === (clickedId ?? focusId),
        ) ?? null)
      : null;

  if (!me || resources.isLoading) return <Spinner className="mt-16" />;
  const list = resources.data?.resources ?? [];

  return (
    <>
      <PageHeader
        title="Resource library"
        subtitle="Everything you need in one place: lesson materials, homework, recordings, pronunciation guides and notes. Filter to find things fast."
        action={
          (me.profile.role === "tutor" || me.profile.role === "admin") && (
            <Button onClick={() => setAddOpen(true)}>
              <Plus className="h-4 w-4" /> Add resource
            </Button>
          )
        }
      />

      <Card className="mb-5">
        <CardBody className="flex flex-wrap items-end gap-3">
          <div className="min-w-48 flex-1">
            <Label>Search</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                className="pl-9"
                placeholder="Try 'Ethiopia', 'slope', 'pronunciation'…"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </div>
          </div>
          <div className="w-44">
            <Label>Type</Label>
            <Select value={type} onChange={(e) => setType(e.target.value)}>
              <option value="">All types</option>
              {Object.entries(TYPE_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </Select>
          </div>
          <Checkbox
            className="w-40"
            label="Low data only"
            description="For limited connections"
            checked={lowData}
            onChange={setLowData}
          />
        </CardBody>
      </Card>

      {list.length === 0 ? (
        <EmptyState
          icon={<Filter className="h-8 w-8" />}
          title="No resources match"
          description="Try a different search or clear the filters."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((r) => {
            const klass = (classes.data?.classes ?? []).find((c) => c.id === r.class_id);
            return (
              <button
                key={r.id}
                onClick={() => setClickedId(r.id)}
                className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="flex items-start justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    {TYPE_ICONS[r.type]}
                  </span>
                  <div className="flex gap-1.5">
                    {r.low_data && <Badge tone="green">Low data</Badge>}
                  </div>
                </div>
                <h3 className="mt-3 line-clamp-2 font-bold text-slate-900">{r.title}</h3>
                <p className="mt-1 line-clamp-2 flex-1 text-xs leading-relaxed text-slate-500">
                  {r.description}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  <Badge tone="sky">{TYPE_LABELS[r.type]}</Badge>
                  {klass && <Badge tone="violet">{klass.curriculum_tag ?? klass.name}</Badge>}
                  {r.size_kb && (
                    <Badge>~{r.size_kb < 1000 ? `${r.size_kb} KB` : `${Math.round(r.size_kb / 1000)} MB`}</Badge>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}

      <ResourceDetail resource={detail} onClose={() => setClickedId(null)} />
      {addOpen && <AddResourceModal classes={classes.data?.classes ?? []} onClose={() => setAddOpen(false)} />}
    </>
  );
}

function ResourceDetail({
  resource,
  onClose,
}: {
  resource: Resource | null;
  onClose: () => void;
}) {
  if (!resource) return null;
  return (
    <Modal open onClose={onClose} title={resource.title} wide>
      <div className="mb-3 flex flex-wrap gap-1.5">
        <Badge tone="sky">{TYPE_LABELS[resource.type]}</Badge>
        {resource.subject && <Badge>{resource.subject}</Badge>}
        {resource.level && <Badge>{resource.level}</Badge>}
        {resource.curriculum_tag && <Badge tone="violet">{resource.curriculum_tag}</Badge>}
        {resource.low_data && <Badge tone="green">Low data</Badge>}
        {resource.due_at && (
          <Badge tone="amber">Due {formatDateTime(resource.due_at)}</Badge>
        )}
      </div>
      {resource.content ? (
        <pre className="max-h-96 overflow-y-auto whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-sm leading-relaxed text-slate-700">
          {resource.content}
        </pre>
      ) : (
        <p className="text-sm text-slate-500">{resource.description}</p>
      )}
      {resource.url && (
        <a
          href={resource.url}
          target="_blank"
          rel="noreferrer"
          className="mt-4 inline-block rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-indigo-700"
        >
          Open resource →
        </a>
      )}
    </Modal>
  );
}

function AddResourceModal({
  classes,
  onClose,
}: {
  classes: Class[];
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    title: "",
    description: "",
    type: "lesson_material" as ResourceType,
    subject: "",
    level: "",
    curriculum_tag: "",
    class_id: "",
    url: "",
    content: "",
    low_data: true,
  });
  const mutation = useMutation({
    mutationFn: () =>
      apiPost("/api/resources", {
        ...form,
        description: form.description || null,
        subject: form.subject || null,
        level: form.level || null,
        curriculum_tag: form.curriculum_tag || null,
        class_id: form.class_id || null,
        url: form.url || null,
        content: form.content || null,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["resources"] });
      onClose();
    },
  });

  return (
    <Modal open onClose={onClose} title="Add a resource" wide>
      <div className="space-y-3">
        <div>
          <Label>Title</Label>
          <Input
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="e.g. Ethiopia Curriculum — Level 4 English: week 9 notes"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label>Type</Label>
            <Select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value as ResourceType })}
            >
              {Object.entries(TYPE_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Label>Attach to class</Label>
            <Select
              value={form.class_id}
              onChange={(e) => setForm({ ...form, class_id: e.target.value })}
            >
              <option value="">Library only (no class)</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <Label>Subject</Label>
            <Input
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              placeholder="English"
            />
          </div>
          <div>
            <Label>Level</Label>
            <Input
              value={form.level}
              onChange={(e) => setForm({ ...form, level: e.target.value })}
              placeholder="Level 4"
            />
          </div>
          <div>
            <Label>Curriculum tag</Label>
            <Input
              value={form.curriculum_tag}
              onChange={(e) => setForm({ ...form, curriculum_tag: e.target.value })}
              placeholder="Ethiopia Curriculum"
            />
          </div>
        </div>
        <div>
          <Label>Link (optional)</Label>
          <Input
            value={form.url}
            onChange={(e) => setForm({ ...form, url: e.target.value })}
            placeholder="https://… (recording, PDF, audio)"
          />
        </div>
        <div>
          <Label>Text content (optional)</Label>
          <textarea
            className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            rows={5}
            value={form.content}
            onChange={(e) => setForm({ ...form, content: e.target.value })}
            placeholder="Notes, questions, flashcards… text works great for low-data students"
          />
        </div>
        <Checkbox
          label="Low data friendly"
          description="Text-based or under ~2 MB, usable on slow connections"
          checked={form.low_data}
          onChange={(v) => setForm({ ...form, low_data: v })}
        />
        {mutation.isError && (
          <p className="text-sm text-rose-600">{(mutation.error as Error).message}</p>
        )}
        <Button
          className="w-full"
          disabled={!form.title.trim()}
          loading={mutation.isPending}
          onClick={() => mutation.mutate()}
        >
          Add to library
        </Button>
      </div>
    </Modal>
  );
}
