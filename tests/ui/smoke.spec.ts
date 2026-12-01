import { test, expect } from '@playwright/test';

// DEMO_TOKEN comes from .env locally and from the repository secret in CI.
const token = process.env.DEMO_TOKEN ?? '';

test('the home page loads and shows free slots', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'AMIT Booking' })).toBeVisible();
  await expect(page.locator('#slots button:not([disabled])').first()).toBeVisible();
});

test('a visitor can book a slot', async ({ page, request }) => {
  await page.goto('/');
  await page.locator('#slots button:not([disabled])').first().click();
  await page.getByLabel('Your name').fill('UI Tester');
  await page.getByRole('button', { name: 'Book' }).click();
  await expect(page.getByTestId('message')).toContainText('Booked');

  // Clean up so that the slot is free again for the next run.
  const bookings: { id: number; name: string }[] = await (await request.get('/api/bookings')).json();
  for (const booking of bookings.filter((b) => b.name === 'UI Tester')) {
    await request.delete(`/api/bookings/${booking.id}`, { headers: { 'x-demo-token': token } });
  }
});
