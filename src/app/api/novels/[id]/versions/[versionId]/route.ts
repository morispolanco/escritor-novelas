import { NextResponse } from "next/server";
import { ensureSchema, getPool } from "@/lib/db";
import { getAuthenticatedUser } from "@/lib/auth";

export async function DELETE(
  _request: Request,
  context: { params: { id: string; versionId: string } }
) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ error: "Sesión no iniciada." }, { status: 401 });
    }
    await ensureSchema();
    const pool = getPool();
    await pool.query(
      "DELETE FROM novel_versions WHERE id = $1 AND novel_id = $2 AND user_id = $3",
      [context.params.versionId, context.params.id, user.id]
    );
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/novels/[id]/versions/[versionId] error:", err);
    return NextResponse.json(
      { error: "No se pudo eliminar la versión." },
      { status: 500 }
    );
  }
}
