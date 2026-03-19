// API-роут для работы с задачами (планировщик)
// Реализует простые операции: получить список задач и создать новую

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/shared/lib/prisma";

// В демо-проекте используем одного «тестового» пользователя
const DEMO_USER_EMAIL = "demo@student.local";

async function getOrCreateDemoUser() {
  // Находим или создаём пользователя для текущей сессии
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

// Получить список задач (фильтрация по периоду и дате через query-параметры)
export async function GET(req: NextRequest) {
  const user = await getOrCreateDemoUser();

  const { searchParams } = new URL(req.url);
  const period = searchParams.get("period") ?? undefined;
  const date = searchParams.get("date") ?? undefined;

  const where: any = { userId: user.id };
  if (period) where.period = period;
  if (date) where.date = new Date(date);

  const tasks = await prisma.task.findMany({
    where,
    orderBy: { date: "asc" },
  });

  return NextResponse.json(tasks);
}

// Создать новую задачу
export async function POST(req: NextRequest) {
  const user = await getOrCreateDemoUser();
  const body = await req.json();

  // Минимальная валидация
  if (!body.title || !body.date || !body.period) {
    return NextResponse.json(
      { error: "title, date и period обязательны" },
      { status: 400 },
    );
  }

  const task = await prisma.task.create({
    data: {
      title: body.title,
      description: body.description ?? null,
      date: new Date(body.date),
      period: body.period,
      status: body.status ?? "pending",
      reminderAt: body.reminderAt ? new Date(body.reminderAt) : null,
      userId: user.id,
    },
  });

  return NextResponse.json(task, { status: 201 });
}

// Обновить задачу (например, смена статуса или текста)
export async function PATCH(req: NextRequest) {
  const user = await getOrCreateDemoUser();
  const body = await req.json();

  if (!body.id) {
    return NextResponse.json({ error: "id обязателен" }, { status: 400 });
  }

  const { id, ...rest } = body;

  try {
    const updated = await prisma.task.update({
      where: { id, userId: user.id },
      data: {
        title: rest.title,
        description: rest.description,
        status: rest.status,
        date: rest.date ? new Date(rest.date) : undefined,
        period: rest.period,
        reminderAt: rest.reminderAt ? new Date(rest.reminderAt) : undefined,
      },
    });

    return NextResponse.json(updated);
  } catch (e) {
    return NextResponse.json({ error: "Задача не найдена" }, { status: 404 });
  }
}

// Удалить задачу
export async function DELETE(req: NextRequest) {
  const user = await getOrCreateDemoUser();
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");

  if (!id) {
    return NextResponse.json({ error: "id обязателен" }, { status: 400 });
  }

  try {
    await prisma.task.delete({
      where: { id, userId: user.id },
    });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: "Задача не найдена" }, { status: 404 });
  }
}


