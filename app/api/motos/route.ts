import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { createUserMotorcycle, listUserMotorcycles } from "@/lib/motos";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Iniciá sesión para ver tus motos." }, { status: 401 });
  try {
    const motos = await listUserMotorcycles(user.id);
    return NextResponse.json({ motos });
  } catch {
    return NextResponse.json({ error: "No pudimos cargar tus motos." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Iniciá sesión para registrar una moto." }, { status: 401 });

  try {
    const body = await request.json();
    const brand = String(body.brand ?? "").trim().slice(0, 50);
    const model = String(body.model ?? "").trim().slice(0, 80);
    const year = Math.min(2030, Math.max(1950, Math.round(Number(body.year) || new Date().getFullYear())));
    const odometerKm = Math.max(0, Number(body.odometerKm) || 0);
    const serviceIntervalKm = Math.max(500, Math.round(Number(body.serviceIntervalKm) || 4000));
    const nextServiceKm = Math.max(0, Math.round(Number(body.nextServiceKm) || odometerKm + serviceIntervalKm));

    if (!brand || !model) {
      return NextResponse.json({ error: "Indicá marca y modelo de la moto." }, { status: 400 });
    }

    const moto = await createUserMotorcycle(user.id, {
      brand,
      model,
      year,
      displacementCc: body.displacementCc ? Math.round(Number(body.displacementCc)) : null,
      odometerKm,
      serviceIntervalKm,
      nextServiceKm,
      fuelTankL: body.fuelTankL ? Number(body.fuelTankL) : null,
      consumptionKml: body.consumptionKml ? Number(body.consumptionKml) : null,
      plate: body.plate ? String(body.plate).trim().toUpperCase().slice(0, 16) : null,
      notes: body.notes ? String(body.notes).trim().slice(0, 300) : null,
      isPrimary: Boolean(body.isPrimary),
    });
    return NextResponse.json({ moto }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "No pudimos registrar la moto." }, { status: 500 });
  }
}
