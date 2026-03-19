// API-роут для работы с финансами
// Позволяет получить список операций и добавить новую запись

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/shared/lib/prisma";

const DEMO_USER_EMAIL = "demo@student.local";

async function getOrCreateDemoUser() {
  const user = await prisma.user.upsert({
    where: { email: DEMO_USER_EMAIL },
    update: {},
    create: {
      email: DEMO_USER_EMAIL,
      name: "Demo User",
    },
  });
  return user;
}

// Получение финансовых операций, можно фильтровать по месяцу через query (?month=YYYY-MM)
export async function GET(req: NextRequest) {
  const user = await getOrCreateDemoUser();
  const { searchParams } = new URL(req.url);
  const month = searchParams.get("month"); // формат YYYY-MM

  const where: any = { userId: user.id };

  if (month) {
    const [yearStr, monthStr] = month.split("-");
    const year = Number(yearStr);
    const monthIndex = Number(monthStr) - 1;
    const start = new Date(year, monthIndex, 1);
    const end = new Date(year, monthIndex + 1, 1);
    where.date = { gte: start, lt: end };
  }

  const records = await prisma.financeRecord.findMany({
    where,
    orderBy: { date: "asc" },
  });

  return NextResponse.json(records);
}

// Создание финансовой операции
export async function POST(req: NextRequest) {
  const user = await getOrCreateDemoUser();
  const body = await req.json();

  if (!body.title || !body.amount || !body.type || !body.date) {
    return NextResponse.json(
      { error: "title, amount, type и date обязательны" },
      { status: 400 },
    );
  }

  const record = await prisma.financeRecord.create({
    data: {
      title: body.title,
      amount: Number(body.amount),
      type: body.type,
      date: new Date(body.date),
      category: body.category ?? null,
      userId: user.id,
    },
  });

  return NextResponse.json(record, { status: 201 });
}

// Удаление финансовой операции
export async function DELETE(req: NextRequest) {
  const user = await getOrCreateDemoUser();
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");

  if (!id) {
    return NextResponse.json({ error: "id обязателен" }, { status: 400 });
  }

  try {
    const deleted = await prisma.financeRecord.deleteMany({
      where: { id, userId: user.id },
    });
    if (deleted.count === 0) {
      return NextResponse.json({ error: "Операция не найдена" }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: "Операция не найдена" }, { status: 404 });
  }
}


