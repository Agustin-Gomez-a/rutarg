import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { deleteUserMotorcycle, updateUserMotorcycle } from "@/lib/motos";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  const { id } = await context.params;
  try {
    const body = await request.json();
    const moto = await updateUserMotorcycle(user.id, id, {
      odometerKm: body.odometerKm !== undefined ? Math.max(0, Number(body.odometerKm)) : undefined,
      nextServiceKm: body.nextServiceKm !== undefined ? Math.max(0, Math.round(Number(body.nextServiceKm))) : undefined,
      plate: body.plate !== undefined ? String(body.plate).trim().toUpperCase().slice(0, 16) : undefined,
      notes: body.notes !== undefined ? String(body.notes).trim().slice(0, 300) : undefined,
      isPrimary: body.isPrimary !== undefined ? Boolean(body.isPrimary) : undefined,
    });
    if (!moto) return NextResponse.json({ error: "Moto no encontrada." }, { status: 404 });
    return NextResponse.json({ moto });
  } catch {
    return NextResponse.json({ error: "No pudimos actualizar la moto." }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  const { id } = await context.params;
  try {
    const ok = await deleteUserMotorcycle(user.id, id);
    if (!ok) return NextResponse.json({ error: "Moto no encontrada." }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "No pudimos eliminar la moto." }, { status: 500 });
  }
}
