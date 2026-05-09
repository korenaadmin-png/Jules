import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const employees = await prisma.employee.findMany();
    return NextResponse.json(employees);
  } catch (error: any) {
    console.error("GET /api/employees error:", error);
    // If DB is not ready, return empty list for now instead of 500
    if (error.code === 'P1001' || error.message.includes('Can\'t reach database')) {
        return NextResponse.json([]);
    }
    return NextResponse.json({ error: "Failed to fetch employees", detail: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const employee = await prisma.employee.create({
      data: {
        name: body.name,
        role: body.role,
        persona: body.persona,
        autonomyLevel: body.autonomyLevel || 2,
        runtimeConfig: body.runtimeConfig || { preferredTier: 2 },
        permissions: body.permissions || { allowedTools: [], hardGatedTools: [] },
      },
    });
    return NextResponse.json(employee);
  } catch (error: any) {
    console.error("POST /api/employees error:", error);
    return NextResponse.json({ error: "Failed to create employee", detail: error.message }, { status: 500 });
  }
}
