import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { arrumarUsuario, FORMATO_USUARIO_DO_DONO } from "@/lib/inova/cadastro";
import { getUserCount, getUserByUsername } from "@/server/queries";
import { hashPassword, createSession } from "@/lib/auth";
import { createFirstUser } from "@/server/queries";

const setupSchema = z.object({
  username: z
    .string()
    .min(3, "Username must be at least 3 characters")
    .max(64)
    .regex(
      FORMATO_USUARIO_DO_DONO,
      "Use um e-mail, ou um nome só com letras, números, pontos, hífens e sublinhados.",
    ),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(256)
    .refine((v) => /[A-Z]/.test(v), "Must contain an uppercase letter")
    .refine((v) => /[0-9]/.test(v), "Must contain a number"),
});

export async function POST(req: NextRequest) {
  try {
    // Only allow setup when no users exist yet.
    const count = await getUserCount();
    if (count > 0) {
      return NextResponse.json(
        { success: false, error: "Setup has already been completed" },
        { status: 409 },
      );
    }

    const body = await req.json();
    const parsed = setupSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 },
      );
    }

    const { password } = parsed.data;
    const username = arrumarUsuario(parsed.data.username);

    const existing = await getUserByUsername(username);
    if (existing) {
      return NextResponse.json(
        { success: false, error: "Username already taken" },
        { status: 409 },
      );
    }

    const passwordHash = await hashPassword(password);
    // Atomic first-user insert: closes the concurrent-POST setup race (the
    // getUserCount() guard above alone is a TOCTOU).
    const user = await createFirstUser(username, passwordHash);
    if (!user) {
      return NextResponse.json(
        { success: false, error: "Setup has already been completed" },
        { status: 409 },
      );
    }
    await createSession(user.id, user.username);

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[setup-api]", err);
    return NextResponse.json(
      { success: false, error: "Something went wrong during setup" },
      { status: 500 },
    );
  }
}
