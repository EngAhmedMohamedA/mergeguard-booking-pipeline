const express = require('express');
const path = require('node:path');

const app = express();
const PORT = Number(process.env.PORT || 3000);

const slots = [
  { id: 1, date: '2030-01-15', time: '09:00', booked: false },
  { id: 2, date: '2030-01-15', time: '10:00', booked: false },
  { id: 3, date: '2030-01-15', time: '11:00', booked: false },
  { id: 4, date: '2030-01-16', time: '09:00', booked: false },
  { id: 5, date: '2030-01-16', time: '10:00', booked: false },
  { id: 6, date: '2030-01-16', time: '11:00', booked: false },
  { id: 7, date: '2030-01-17', time: '09:00', booked: false },
  { id: 8, date: '2030-01-17', time: '10:00', booked: false },
  { id: 9, date: '2030-01-17', time: '11:00', booked: false },
  { id: 10, date: '2030-01-18', time: '09:00', booked: false },
  { id: 11, date: '2030-01-18', time: '10:00', booked: false },
  { id: 12, date: '2030-01-18', time: '11:00', booked: false },
];
const bookings = [];
let nextBookingId = 1;

app.use(express.json());

// Headers sent on every reply.
// X-Content-Type-Options is set on purpose (ZAP rule 10021 passes).
// No Content-Security-Policy and no X-Frame-Options on purpose: open findings BOOK-102 and BOOK-103.
// X-Powered-By stays on (Express default): open finding BOOK-101.
app.use((req, res, next) => {
  res.set('X-Content-Type-Options', 'nosniff');
  res.set('Cache-Control', 'no-store');
  next();
});

app.get('/api/slots', (req, res) => {
  res.json(slots);
});

app.post('/api/bookings', (req, res) => {
  const { slotId, name } = req.body || {};
  if (
    !Number.isInteger(slotId) ||
    typeof name !== 'string' ||
    name.trim() === '' ||
    name.length > 60
  ) {
    return res
      .status(400)
      .json({ error: 'slotId (integer) and name (1-60 characters) are required' });
  }
  const slot = slots.find((s) => s.id === slotId);
  if (!slot) {
    return res.status(404).json({ error: 'Slot not found' });
  }
  if (slot.booked) {
    return res.status(409).json({ error: 'Slot already booked' });
  }
  slot.booked = true;
  const booking = {
    id: nextBookingId++,
    slotId: slot.id,
    name: name.trim(),
    slot: `${slot.date} ${slot.time}`,
  };
  bookings.push(booking);
  res.status(201).json(booking);
});

app.get('/api/bookings', (req, res) => {
  res.json(bookings);
});

// Cancelling a booking needs the token when DEMO_TOKEN is set in the environment.
// When DEMO_TOKEN is empty (for example a pull request from a fork) the check is skipped.
app.delete('/api/bookings/:id', (req, res) => {
  const expected = process.env.DEMO_TOKEN;
  if (expected && req.get('x-demo-token') !== expected) {
    return res.status(401).json({ error: 'Missing or wrong token' });
  }
  const index = bookings.findIndex((b) => b.id === Number(req.params.id));
  if (index === -1) {
    return res.status(404).json({ error: 'Booking not found' });
  }
  const [removed] = bookings.splice(index, 1);
  const slot = slots.find((s) => s.id === removed.slotId);
  if (slot) {
    slot.booked = false;
  }
  res.status(204).end();
});

app.use(express.static(path.join(__dirname, 'public')));

app.use((err, req, res, next) => {
  res.status(err.status || 500).json({ error: 'Bad request' });
});

app.listen(PORT, () => {
  console.log(`Booking app listening on http://localhost:${PORT}`);
});
