/**
 * npm run seed   (package.json: "seed": "ts-node -r tsconfig-paths/register src/seed/seed.ts")
 * Idempotent: running it twice must not fail or duplicate data.
 * Boots Nest without HTTP, then uses your services/repositories.
 * Lines marked ADAPT depend on your code.
 */
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
// ADAPT: import your services / repositories
// import { UsersService } from '../users/users.service';
// import { RestaurantsService } from '../restaurants/restaurants.service';
// import { OrdersService } from '../orders/orders.service';

const PASSWORD = 'Passw0rd!Demo'; // documented in README "Accounts" table

const USERS = [
  { email: 'almaz@example.et',    role: 'customer',   name: 'Almaz Tesfaye' },
  { email: 'dawit@example.et',    role: 'customer',   name: 'Dawit Bekele' },   // 2nd customer: ownership demo
  { email: 'kebede@example.et',   role: 'courier',    name: 'Kebede Alemu' },
  { email: 'yod@example.et',      role: 'restaurant', name: 'Yodit Haile' },    // owns restaurant id 1
  { email: 'staff@addiseats.et',  role: 'staff',      name: 'Addis Eats Staff' },
];

const RESTAURANTS = [
  { key: 'r1', name: 'Yod Abyssinia', ownerEmail: 'yod@example.et' },
  { key: 'r2', name: 'ሸገር ክትፎ (Sheger Kitfo)', ownerEmail: 'yod@example.et' },
];

// priceSantim: integer santim (1 ETB = 100 santim)
const DISHES = [
  { restaurant: 'r1', name: 'ዶሮ ወጥ (Doro Wat)',   priceSantim: 35000 },
  { restaurant: 'r1', name: 'ሽሮ (Shiro)',         priceSantim: 18000 },
  { restaurant: 'r1', name: 'ጥብስ (Tibs)',         priceSantim: 28000 },
  { restaurant: 'r2', name: 'ክትፎ (Kitfo)',       priceSantim: 40000 },
  { restaurant: 'r2', name: 'ቋንጣ ፍርፍር (Kwanta Firfir)', priceSantim: 32000 },
  { restaurant: 'r2', name: 'ጎመን (Gomen)',        priceSantim: 15000 },
];

// One order in every status so cancellation can be shown succeeding AND failing.
const ORDERS = [
  { customer: 'almaz@example.et', status: 'PENDING' },
  { customer: 'almaz@example.et', status: 'PREPARING' },
  { customer: 'dawit@example.et', status: 'ON_THE_WAY' },
  { customer: 'dawit@example.et', status: 'DELIVERED' },
];

async function main() {
  const app = await NestFactory.createApplicationContext(AppModule, { logger: ['error', 'warn'] });

  // ADAPT each block below. Pattern: find-by-natural-key, create only if missing.
  for (const u of USERS) {
    // const existing = await app.get(UsersService).findByEmail(u.email);
    // if (!existing) await app.get(UsersService).create({ ...u, password: PASSWORD });
    console.log(`user      ${u.email} (${u.role})`);
  }
  for (const r of RESTAURANTS) {
    // upsert by name
    console.log(`restaurant ${r.name}`);
  }
  for (const d of DISHES) {
    // upsert by (restaurant, name)
    console.log(`dish      ${d.name}  ${d.priceSantim} santim`);
  }
  for (const o of ORDERS) {
    // skip if an order with this (customer, status) already exists
    console.log(`order     ${o.customer} ${o.status}`);
  }
  // One support message, unclassified, for the AI path:
  // upsert { from: 'almaz@example.et', body: 'My injera was cold and the courier was late.', category: null }

  await app.close();
  console.log('Seed complete (safe to run again).');
}

main().catch((e) => { console.error(e); process.exit(1); });
