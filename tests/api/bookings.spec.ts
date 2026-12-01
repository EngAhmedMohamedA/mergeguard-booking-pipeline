import { test, expect } from '@playwright/test';

// DEMO_TOKEN comes from .env locally and from the repository secret in CI.
const token = process.env.DEMO_TOKEN ?? '';
const authHeaders: Record<string, string> = token ? { 'x-demo-token': token } : {};

// The API tests use the last free slot (id 12). The UI test uses the first one,
// so the two projects can run together without a 409 conflict.
const SLOT_ID = 12;

// Remove every booking this file made, after every test, even after a failure.
test.afterEach(async ({ request }) => {
  const bookings: { id: number; name: string }[] = await (await request.get('/api/bookings')).json();
  for (const booking of bookings.filter((b) => b.name === 'API Tester')) {
    await request.delete(`/api/bookings/${booking.id}`, { headers: authHeaders });
  }
});

test('GET /api/slots returns the list of slots', async ({ request }) => {
  const response = await request.get('/api/slots');
  expect(response.status()).toBe(200);
  const slots = await response.json();
  expect(Array.isArray(slots)).toBe(true);
  expect(slots.length).toBe(12);
  expect(slots[0]).toMatchObject({ id: 1, date: '2030-01-15', time: '09:00' });
});

test('POST /api/bookings creates a booking and marks the slot as booked', async ({ request }) => {
  const response = await request.post('/api/bookings', {
    data: { slotId: SLOT_ID, name: 'API Tester' },
  });
  expect(response.status()).toBe(201);
  const booking = await response.json();
  expect(booking).toMatchObject({ slotId: SLOT_ID, name: 'API Tester', slot: '2030-01-18 11:00' });

  const slots: { id: number; booked: boolean }[] = await (await request.get('/api/slots')).json();
  expect(slots.find((s) => s.id === SLOT_ID)?.booked).toBe(true);
});

test('POST /api/bookings without a name returns 400', async ({ request }) => {
  const response = await request.post('/api/bookings', { data: { slotId: SLOT_ID } });
  expect(response.status()).toBe(400);
  const body = await response.json();
  expect(body.error).toBeTruthy();
});

test('POST /api/bookings with an unknown slot returns 404', async ({ request }) => {
  const response = await request.post('/api/bookings', {
    data: { slotId: 9999, name: 'API Tester' },
  });
  expect(response.status()).toBe(404);
});

test('booking the same slot twice returns 409', async ({ request }) => {
  const first = await request.post('/api/bookings', {
    data: { slotId: SLOT_ID, name: 'API Tester' },
  });
  expect(first.status()).toBe(201);
  const second = await request.post('/api/bookings', {
    data: { slotId: SLOT_ID, name: 'API Tester' },
  });
  expect(second.status()).toBe(409);
});

test('DELETE /api/bookings/:id without the token returns 401', async ({ request }) => {
  test.skip(!token, 'DEMO_TOKEN is not set, so the server does not check the token');
  const created = await request.post('/api/bookings', {
    data: { slotId: SLOT_ID, name: 'API Tester' },
  });
  expect(created.status()).toBe(201);
  const booking = await created.json();

  const response = await request.delete(`/api/bookings/${booking.id}`);
  expect(response.status()).toBe(401);
});
