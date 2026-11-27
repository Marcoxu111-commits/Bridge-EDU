const DAILY_API_BASE_URL = "https://api.daily.co/v1";

function dailyHeaders(): HeadersInit {
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${process.env.DAILY_API_KEY ?? ""}`,
  };
}

/** Creates a private Daily room, or reuses one that already exists.
 * Rooms are named deterministically so two simultaneous first-joins
 * converge instead of racing. */
export async function createRoom(name: string, exp: Date): Promise<string> {
  const res = await fetch(`${DAILY_API_BASE_URL}/rooms`, {
    method: "POST",
    headers: dailyHeaders(),
    body: JSON.stringify({
      name,
      privacy: "private",
      properties: {
        exp: Math.floor(exp.getTime() / 1000),
        enable_prejoin_ui: true,
        eject_at_room_exp: true,
      },
    }),
  });
  if (res.status === 400 && (await res.text()).includes("already exists")) {
    return name;
  }
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Daily room creation failed: ${text}`);
  }
  return ((await res.json()) as { name: string }).name;
}

/** Mints a short-lived meeting token scoped to one room. A room name alone
 * is never enough to enter — every participant needs one of these. */
export async function createMeetingToken(
  roomName: string,
  user_name: string,
  is_owner: boolean,
  exp: Date,
): Promise<string> {
  const res = await fetch(`${DAILY_API_BASE_URL}/meeting-tokens`, {
    method: "POST",
    headers: dailyHeaders(),
    body: JSON.stringify({
      properties: {
        room_name: roomName,
        user_name,
        is_owner,
        exp: Math.floor(exp.getTime() / 1000),
      },
    }),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Daily token mint failed: ${text}`);
  }
  return ((await res.json()) as { token: string }).token;
}

export function roomUrl(roomName: string): string {
  return `https://${process.env.DAILY_DOMAIN}/${roomName}`;
}
