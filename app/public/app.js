const slotList = document.getElementById('slots');
const nameInput = document.getElementById('name');
const bookButton = document.getElementById('book');
const message = document.getElementById('message');
const bookingList = document.getElementById('bookings');

let chosenSlotId = null;

// Select a free slot, then press Book
function showMessage(text) {
  message.textContent = text;
}

async function loadSlots() {
  const response = await fetch('/api/slots');
  const slots = await response.json();
  slotList.replaceChildren();
  for (const slot of slots) {
    const item = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = `${slot.date} ${slot.time}`;
    button.disabled = slot.booked;
    if (slot.id === chosenSlotId && !slot.booked) {
      button.classList.add('chosen');
    }
    button.addEventListener('click', () => {
      chosenSlotId = slot.id;
      bookButton.disabled = false;
      for (const other of slotList.querySelectorAll('button')) {
        other.classList.remove('chosen');
      }
      button.classList.add('chosen');
    });
    item.appendChild(button);
    slotList.appendChild(item);
  }
}

async function loadBookings() {
  const response = await fetch('/api/bookings');
  const bookings = await response.json();
  bookingList.replaceChildren();
  for (const booking of bookings) {
    const item = document.createElement('li');
    item.textContent = `${booking.slot} - ${booking.name}`;
    bookingList.appendChild(item);
  }
}

bookButton.addEventListener('click', async () => {
  const name = nameInput.value.trim();
  if (chosenSlotId === null || name === '') {
    showMessage('Choose a time slot and type your name.');
    return;
  }
  const response = await fetch('/api/bookings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ slotId: chosenSlotId, name }),
  });
  const data = await response.json();
  if (response.ok) {
    showMessage(`Booked ${data.slot} for ${data.name}`);
    chosenSlotId = null;
    bookButton.disabled = true;
    nameInput.value = '';
  } else {
    showMessage(`Could not book: ${data.error}`);
  }
  await loadSlots();
  await loadBookings();
});

loadSlots();
loadBookings();
