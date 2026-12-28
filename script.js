// 메뉴 보기 링크는 각 메뉴 영역으로 부드럽게 이동합니다.
document.querySelectorAll('a[href="#메뉴"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    const menu = document.getElementById('메뉴');
    if (!menu) return;
    event.preventDefault();
    menu.scrollIntoView({ behavior: 'smooth', block: 'start' });
    history.replaceState(null, '', '#메뉴');
  });
});

const menuViewer = document.querySelector('.menu-viewer');
const viewerImage = document.querySelector('.viewer-image');
const viewerName = document.querySelector('.viewer-name');
const viewerPrice = document.querySelector('.viewer-price');
const viewerClose = document.querySelector('.viewer-close');

function openMenuViewer(card) {
  const image = card.querySelector('img');
  viewerImage.src = image.src;
  viewerImage.alt = image.alt;
  viewerName.textContent = card.dataset.name;
  viewerPrice.textContent = card.dataset.price;
  menuViewer.showModal();
  viewerClose.focus();
}

document.querySelectorAll('.menu-card').forEach((card) => {
  card.addEventListener('click', () => openMenuViewer(card));
  card.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openMenuViewer(card);
    }
  });
});

viewerClose.addEventListener('click', () => menuViewer.close());
menuViewer.addEventListener('click', (event) => {
  if (event.target === menuViewer) menuViewer.close();
});

const reservationForm = document.querySelector('.reservation-form');
const reservationList = document.querySelector('.reservation-list');
const reservationEmpty = document.querySelector('.reservation-empty');
const reservationCount = document.querySelector('.reservation-count');
const reservationStorageKey = 'cafeHajodaeReservations';
const reservationSubmit = document.querySelector('.reservation-submit');
const reservationCancel = document.querySelector('.reservation-cancel');
let editingIndex = null;
const reservationFields = {
  nickname: document.querySelector('#reservation-nickname'),
  menu: document.querySelector('#reservation-menu'),
  quantity: document.querySelector('#reservation-quantity'),
};
const reservationErrors = {
  nickname: document.querySelector('#nickname-error'),
  menu: document.querySelector('#menu-error'),
  quantity: document.querySelector('#quantity-error'),
};

function readReservations() {
  try {
    const saved = JSON.parse(localStorage.getItem(reservationStorageKey) || '[]');
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function renderReservations() {
  const reservations = readReservations();
  reservationList.replaceChildren();
  reservationCount.textContent = `예약 ${reservations.length}건`;
  reservationEmpty.hidden = reservations.length > 0;

  reservations.forEach((reservation, index) => {
    const item = document.createElement('li');
    const summary = document.createElement('div');
    summary.className = 'reservation-summary';
    const menu = document.createElement('strong');
    menu.textContent = reservation.menu;
    const quantity = document.createElement('span');
    quantity.textContent = `${reservation.quantity}개`;
    const time = document.createElement('p');
    time.textContent = `찾을 시간: ${reservation.time || '미정'}`;
    const actions = document.createElement('div');
    actions.className = 'reservation-row-actions';
    const editButton = document.createElement('button');
    editButton.type = 'button';
    editButton.className = 'reservation-edit';
    editButton.dataset.action = 'edit';
    editButton.dataset.index = String(index);
    editButton.textContent = '고치기';
    editButton.setAttribute('aria-label', `${reservation.menu} 예약 고치기`);
    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.className = 'reservation-delete';
    deleteButton.dataset.action = 'delete';
    deleteButton.dataset.index = String(index);
    deleteButton.textContent = '지우기';
    deleteButton.setAttribute('aria-label', `${reservation.menu} 예약 지우기`);
    actions.append(editButton, deleteButton);
    summary.append(menu, quantity);
    item.append(summary, time, actions);
    reservationList.append(item);
  });
}

function showReservationError(name, message) {
  reservationErrors[name].textContent = message;
  reservationFields[name].setAttribute('aria-invalid', message ? 'true' : 'false');
}

function clearReservationErrors() {
  Object.keys(reservationErrors).forEach((name) => showReservationError(name, ''));
}

function stopEditing() {
  editingIndex = null;
  reservationForm.reset();
  reservationForm.classList.remove('is-editing');
  reservationSubmit.textContent = '예약 메모 저장';
  reservationCancel.hidden = true;
  clearReservationErrors();
}

reservationForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const nickname = reservationFields.nickname.value.trim();
  const menu = reservationFields.menu.value;
  const quantityText = reservationFields.quantity.value.trim();
  const quantity = Number(quantityText);
  const messages = {
    nickname: !nickname
      ? '별명을 입력해 주세요.'
      : Array.from(nickname).length > 20
        ? '별명은 20자까지 입력할 수 있어요.'
        : '',
    menu: !menu ? '메뉴를 선택해 주세요.' : '',
    quantity: !quantityText
      ? '개수를 입력해 주세요.'
      : !/^\d+$/.test(quantityText) || quantity < 1 || quantity > 10
        ? '개수는 1개부터 10개까지 입력해 주세요.'
        : '',
  };

  Object.entries(messages).forEach(([name, message]) => showReservationError(name, message));
  const firstInvalid = Object.keys(messages).find((name) => messages[name]);
  if (firstInvalid) {
    reservationFields[firstInvalid].focus();
    return;
  }

  const reservations = readReservations();
  const updatedReservation = {
    nickname,
    menu,
    quantity,
    time: document.querySelector('#reservation-time').value,
  };
  if (editingIndex === null) {
    reservations.unshift(updatedReservation);
  } else if (reservations[editingIndex]) {
    reservations[editingIndex] = updatedReservation;
  } else {
    reservations.unshift(updatedReservation);
  }
  try {
    localStorage.setItem(reservationStorageKey, JSON.stringify(reservations));
  } catch {
    reservationErrors.nickname.textContent = '브라우저에 저장하지 못했어요. 다시 시도해 주세요.';
    return;
  }

  stopEditing();
  renderReservations();
});

reservationList.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const index = Number(button.dataset.index);
  const reservations = readReservations();
  const reservation = reservations[index];
  if (!reservation) return;

  if (button.dataset.action === 'edit') {
    editingIndex = index;
    reservationFields.nickname.value = reservation.nickname || '';
    reservationFields.menu.value = reservation.menu;
    reservationFields.quantity.value = reservation.quantity;
    document.querySelector('#reservation-time').value = reservation.time || '';
    clearReservationErrors();
    reservationForm.classList.add('is-editing');
    reservationSubmit.textContent = '수정 내용 저장';
    reservationCancel.hidden = false;
    reservationForm.scrollIntoView({ behavior: 'smooth', block: 'center' });
    reservationFields.nickname.focus({ preventScroll: true });
    return;
  }

  if (button.dataset.action === 'delete') {
    if (!window.confirm('정말 지울까요?')) return;
    reservations.splice(index, 1);
    try {
      localStorage.setItem(reservationStorageKey, JSON.stringify(reservations));
    } catch {
      return;
    }
    if (editingIndex === index) {
      stopEditing();
    } else if (editingIndex !== null && index < editingIndex) {
      editingIndex -= 1;
    }
    renderReservations();
  }
});

reservationCancel.addEventListener('click', stopEditing);
renderReservations();





