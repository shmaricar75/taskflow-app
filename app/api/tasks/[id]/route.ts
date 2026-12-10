import { NextResponse } from "next/server";
import { getSql, mapTaskRow, type TaskRow } from "@/lib/db";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!UUID_REGEX.test(id)) {
      return NextResponse.json({ error: "Invalid task ID." }, { status: 400 });
    }

    const body = (await request.json().catch(() => null)) as {
      title?: unknown;
      description?: unknown;
      completed?: unknown;
    } | null;

    if (!body) {
      return NextResponse.json(
        { error: "Invalid JSON body." },
        { status: 400 }
      );
    }

    const hasTitle = "title" in body;
    const hasDescription = "description" in body;
    const hasCompleted = "completed" in body;

    if (!hasTitle && !hasDescription && !hasCompleted) {
      return NextResponse.json(
        { error: "No fields provided to update." },
        { status: 400 }
      );
    }

    if (hasTitle && (typeof body.title !== "string" || !body.title.trim())) {
      return NextResponse.json(
        { error: "Task title cannot be empty." },
        { status: 400 }
      );
    }

    if (hasCompleted && typeof body.completed !== "boolean") {
      return NextResponse.json(
        { error: "Completed must be a boolean." },
        { status: 400 }
      );
    }

    const sql = getSql();
    const existing = (await sql`
      SELECT id, title, description, completed, created_at
      FROM tasks
      WHERE id = ${id}
    `) as TaskRow[];

    if (existing.length === 0) {
      return NextResponse.json({ error: "Task not found." }, { status: 404 });
    }

    const current = existing[0];
    const nextTitle = hasTitle ? (body.title as string).trim() : current.title;
    const nextDescription = hasDescription
      ? typeof body.description === "string" && body.description.trim()
        ? body.description.trim()
        : null
      : current.description;
    const nextCompleted = hasCompleted
      ? (body.completed as boolean)
      : current.completed;

    const updated = (await sql`
      UPDATE tasks
      SET title = ${nextTitle},
          description = ${nextDescription},
          completed = ${nextCompleted}
      WHERE id = ${id}
      RETURNING id, title, description, completed, created_at
    `) as TaskRow[];

    return NextResponse.json(mapTaskRow(updated[0]), { status: 200 });
  } catch (error) {
    console.error("PATCH /api/tasks/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to update task." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!UUID_REGEX.test(id)) {
      return NextResponse.json({ error: "Invalid task ID." }, { status: 400 });
    }

    const sql = getSql();
    const deleted = (await sql`
      DELETE FROM tasks
      WHERE id = ${id}
      RETURNING id
    `) as { id: string }[];

    if (deleted.length === 0) {
      return NextResponse.json({ error: "Task not found." }, { status: 404 });
    }

    return NextResponse.json({ deleted: true, id: deleted[0].id }, { status: 200 });
  } catch (error) {
    console.error("DELETE /api/tasks/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to delete task." },
      { status: 500 }
    );
  }
}
