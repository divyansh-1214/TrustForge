import dns from "node:dns";
import net from "node:net";
import "dotenv/config";

dns.setDefaultResultOrder("ipv4first");
net.setDefaultAutoSelectFamily(false);

import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client.js";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is not defined");
}

const adapter = new PrismaPg({
  connectionString: databaseUrl,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
});

const prisma = new PrismaClient({ adapter });

export default prisma;
