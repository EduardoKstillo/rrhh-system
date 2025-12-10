// src/config/database.js

// 1. IMPORTS NECESARIOS
import { createRequire } from 'module'; // Necesario para crear un 'require' manual
import pg from 'pg'; 
import { PrismaPg } from '@prisma/adapter-pg';
import dotenv from 'dotenv';

// Cargar variables de entorno
dotenv.config();

// 2. EL TRUCO (SOLUCIÓN AL ERROR DEL ISSUE #28670)
// Creamos una función 'require' compatible con ESM para importar Prisma sin errores
const require = createRequire(import.meta.url);
const { PrismaClient } = require('@prisma/client');

// 3. CONFIGURACIÓN DEL DRIVER (PRISMA 7 + POSTGRES)
const { Pool } = pg;
const connectionString = process.env.DATABASE_URL;

const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);

// 4. SINGLETON (PARA EVITAR MÚLTIPLES CONEXIONES EN DEV)
const globalForPrisma = globalThis;

export const prisma = globalForPrisma.prisma || new PrismaClient({
  adapter, 
  log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
});

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

// 5. FUNCIONES DE CONEXIÓN
export async function connectDB() {
  try {
    await prisma.$connect();
    console.log('✅ Base de datos conectada (Prisma 7 + ESM Fix)');
  } catch (error) {
    console.error('❌ Error crítico al conectar a BD:', error);
    process.exit(1);
  }
}

export async function disconnectDB() {
  await prisma.$disconnect();
  console.log('Base de datos desconectada');
}