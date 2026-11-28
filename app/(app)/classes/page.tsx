"use client";

import { useQuery } from "@tanstack/react-query";
import { BookOpen, School, Users } from "lucide-react";
import { apiGet } from "@/lib/api-client";
import { useSession } from "@/lib/hooks/use-session";
import { useDirectory } from "@/lib/hooks/use-directory";
import type { Class } from "@/lib/types";
import {
  Badge,
  Card,
  CardBody,
  EmptyState,
  LinkButton,
  PageHeader,
  Spinner,
} from "@/components/ui/core";
import { cn, subjectTone } from "@/lib/utils";

export default function ClassesPage() {
  const { me } = useSession();
  const classes = useQuery({
    queryKey: ["classes"],
    queryFn: () => apiGet<{ classes: Class[] }>("/api/classes"),
  });
  const directory = useDirectory();
  if (!me || classes.isLoading) return <Spinner className="mt-16" />;

  const role = me.profile.role;
  const all = classes.data?.classes ?? [];
  const mine = all.filter((c) =>
    role === "tutor" ? c.tutor_id === me.profile.id : true,
  );

  return (
    <>
      <PageHeader
        title="My classes"
        subtitle="Classes bring students, tutors, resources and homework together."
      />
      {mine.length === 0 ? (
        <EmptyState
          icon={<Users className="h-8 w-8" />}
          title="No classes yet"
          description={
            role === "student"
              ? "A coordinator or administrator will enroll you in a class. Class materials and homework will appear here."
              : "An administrator can assign you to lead a class."
          }
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2">
          {mine.map((c) => (
            <ClassCard
              key={c.id}
              klass={c}
              tutorName={directory.nameFor(c.tutor_id) ?? "Unassigned"}
            />
          ))}
        </div>
      )}
    </>
  );
}

function ClassCard({
  klass,
  tutorName,
}: {
  klass: Class;
  tutorName: string;
}) {
  const tone = subjectTone(klass.subject);
  return (
    <Card className={cn("flex flex-col", tone.bg, tone.border)}>
      <CardBody className="flex flex-1 flex-col">
        <div className="flex items-start justify-between gap-2">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <BookOpen className="h-5 w-5" />
          </span>
          {klass.curriculum_tag && (
            <Badge tone="violet">{klass.curriculum_tag}</Badge>
          )}
        </div>
        <h3 className="mt-3 font-bold text-slate-900">{klass.name}</h3>
        <p className="mt-1 flex-1 text-sm leading-relaxed text-slate-600">
          {klass.description}
        </p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          <Badge tone="sky">{klass.subject}</Badge>
          <Badge>{klass.level}</Badge>
        </div>
        <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-500">
          <School className="h-3.5 w-3.5" /> Tutor: {tutorName}
        </p>
        <LinkButton href={`/classes/${klass.id}`} variant="secondary" className="mt-4 w-full">
          Open class
        </LinkButton>
      </CardBody>
    </Card>
  );
}
