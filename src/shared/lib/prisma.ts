// Единая точка инициализации Prisma Client
// Так мы избегаем повторного создания клиента в dev-режиме

import { PrismaClient } from "@prisma/client";

// Расширяем глобальный объект, чтобы хранить один инстанс Prisma
const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: ["error", "warn"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}


