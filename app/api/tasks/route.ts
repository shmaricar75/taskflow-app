import { NextResponse } from "next/server";
import { getSql, mapTaskRow, type TaskRow } from "@/lib/db";

export async function GET() {
  try {
    const sql = getSql();
    const rows = (await sql`
      SELECT id, title, description, completed, created_at
      FROM tasks
      ORDER BY created_at DESC
    `) as TaskRow[];

    return NextResponse.json(rows.map(mapTaskRow), { status: 200 });
  } catch (error) {
    console.error("GET /api/tasks error:", error);
    return NextResponse.json(
      { error: "Failed to load tasks." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as {
      title?: unknown;
      description?: unknown;
    } | null;

    if (!body || typeof body.title !== "string" || !body.title.trim()) {
      return NextResponse.json(
        { error: "Task title is required." },
        { status: 400 }
      );
    }

    const title = body.title.trim();
    const description =
      typeof body.description === "string" && body.description.trim()
        ? body.description.trim()
        : null;

    const sql = getSql();
    const rows = (await sql`
      INSERT INTO tasks (title, description)
      VALUES (${title}, ${description})
      RETURNING id, title, description, completed, created_at
    `) as TaskRow[];

    return NextResponse.json(mapTaskRow(rows[0]), { status: 201 });
  } catch (error) {
    console.error("POST /api/tasks error:", error);
    return NextResponse.json(
      { error: "Failed to create task." },
      { status: 500 }
    );
  }
}
