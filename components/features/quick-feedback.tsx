"use client";

import Link from "next/link";
import { useState } from "react";
import { Heart, Star } from "lucide-react";
import { apiPost } from "@/lib/api-client";
import { Alert, Button, Card, CardBody, CardHeader, LinkButton } from "@/components/ui/core";
import { Textarea } from "@/components/ui/form";
import { cn } from "@/lib/utils";

/** Compact feedback form embedded in the student dashboard: rate the
 * platform in a few seconds, or go to the full feedback page. */
export function QuickFeedback() {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    setBusy(true);
    setError(null);
    try {
      await apiPost("/api/feedback", {
        kind: "platform",
        rating,
        comment: comment.trim() || null,
        tags: [],
      });
      setDone(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not send feedback");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardHeader
        title="Feedback"
        subtitle="How is Bridge EDU working for you? Every response is read by a person."
        action={
          <Link
            href="/feedback"
            className="text-xs font-bold text-indigo-600 hover:underline"
          >
            More options →
          </Link>
        }
      />
      <CardBody>
        {done ? (
          <div className="space-y-3">
            <Alert tone="success" title="Thank you!">
              Your feedback was recorded for the Bridge EDU team.
            </Alert>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setDone(false);
                setRating(0);
                setComment("");
              }}
            >
              Send another
            </Button>
          </div>
        ) : (
          <div className="flex flex-wrap items-start gap-5">
            <div className="min-w-48 flex-1">
              <p className="mb-2 text-sm font-bold text-slate-800">Your rating</p>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((v) => (
                  <button key={v} type="button" onClick={() => setRating(v)}>
                    <Star
                      className={cn(
                        "h-7 w-7 transition-colors",
                        v <= rating
                          ? "fill-amber-400 text-amber-400"
                          : "text-slate-300",
                      )}
                    />
                  </button>
                ))}
              </div>
              <p className="mt-1.5 text-xs text-slate-400">
                {rating === 0
                  ? "Tap a star"
                  : ["", "Not great", "Okay", "Good", "Great", "Love it"][rating]}
              </p>
            </div>
            <div className="min-w-64 flex-[2]">
              <p className="mb-2 text-sm font-bold text-slate-800">
                Anything to tell us? (optional)
              </p>
              <Textarea
                rows={2}
                placeholder="Ideas, bugs, worries — all welcome."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
              {error && <p className="mt-2 text-sm text-rose-600">{error}</p>}
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <Button
                  size="sm"
                  disabled={rating === 0}
                  loading={busy}
                  onClick={submit}
                >
                  <Heart className="h-4 w-4" /> Send feedback
                </Button>
                <LinkButton href="/feedback" size="sm" variant="ghost">
                  Rate a specific session instead
                </LinkButton>
              </div>
            </div>
          </div>
        )}
      </CardBody>
    </Card>
  );
}
