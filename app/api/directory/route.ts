import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth/server";
import { listPeople } from "@/lib/data/people";

/** A minimal, privacy-safe directory: names and roles only. Used to label
 * sessions and rosters. No contact details are exposed here. */
export async function GET(req: NextRequest) {
  const user = await getCurrentUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const people = await listPeople();
  return NextResponse.json({
    people: people.map((p) => ({
      id: p.id,
      full_name: p.full_name,
      role: p.role,
      avatar_seed: p.avatar_seed,
    })),
  });
}
