// ===================== DOM ELEMENTS =====================
const currentOperandEl = document.getElementById('currentOperand');
const prevOperandEl = document.getElementById('prevOperand');
const buttons = document.querySelectorAll('.btn');
const overlay = document.getElementById('overlay');
const popup = document.getElementById('popup');
const closeBtn = document.getElementById('closeBtn');
const recalcBtn = document.getElementById('recalcBtn');
const loadingText = document.getElementById('loadingText');

// ===================== CALCULATOR STATE =====================
let currentOperand = '0';
let prevOperand = '';
let operator = null;
let shouldResetScreen = false;

function updateDisplay() {
  currentOperandEl.textContent = currentOperand;
  prevOperandEl.textContent = prevOperand
    ? `${prevOperand} ${operator || ''}`
    : '';
}

function appendNumber(number) {
  if (shouldResetScreen) {
    currentOperand = '';
    shouldResetScreen = false;
  }
  if (number === '.' && currentOperand.includes('.')) return;
  if (currentOperand === '0' && number !== '.') {
    currentOperand = number;
  } else {
    currentOperand += number;
  }
}

function chooseOperator(op) {
  if (currentOperand === '' && prevOperand === '') return;
  if (prevOperand !== '' && !shouldResetScreen) {
    // chain operators without calculating (calculation only happens on "=")
  }
  operator = op;
  prevOperand = currentOperand;
  shouldResetScreen = true;
}

function clearAll() {
  currentOperand = '0';
  prevOperand = '';
  operator = null;
  shouldResetScreen = false;
}

function deleteLast() {
  if (shouldResetScreen) return;
  currentOperand = currentOperand.toString().slice(0, -1);
  if (currentOperand === '' || currentOperand === '-') currentOperand = '0';
}

function percent() {
  currentOperand = (parseFloat(currentOperand) / 100).toString();
}

// ===================== BUTTON EVENTS =====================
buttons.forEach(btn => {
  btn.addEventListener('click', () => {
    const number = btn.dataset.number;
    const action = btn.dataset.action;

    if (number !== undefined) {
      appendNumber(number);
      updateDisplay();
      return;
    }

    switch (action) {
      case 'clear':
        clearAll();
        updateDisplay();
        break;
      case 'delete':
        deleteLast();
        updateDisplay();
        break;
      case 'percent':
        percent();
        updateDisplay();
        break;
      case 'operator':
        chooseOperator(btn.dataset.value);
        updateDisplay();
        break;
      case 'equals':
        triggerPremiumPopup();
        break;
    }
  });
});

// ===================== KEYBOARD SUPPORT =====================
document.addEventListener('keydown', (e) => {
  if (!isNaN(e.key) || e.key === '.') {
    appendNumber(e.key);
    updateDisplay();
  } else if (['+', '-', '*', '/'].includes(e.key)) {
    const map = { '+': '+', '-': '-', '*': '×', '/': '÷' };
    chooseOperator(map[e.key]);
    updateDisplay();
  } else if (e.key === 'Enter' || e.key === '=') {
    e.preventDefault();
    triggerPremiumPopup();
  } else if (e.key === 'Backspace') {
    deleteLast();
    updateDisplay();
  } else if (e.key === 'Escape') {
    closePopup();
  }
});

// ===================== PREMIUM POPUP LOGIC (THE JOKE) =====================
function triggerPremiumPopup() {
  if (currentOperand === '' || currentOperand === '0') {
    if (prevOperand === '') return; // nothing entered at all, do nothing
  }
  resetFakeProgress();
  overlay.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closePopup() {
  overlay.classList.remove('active');
  document.body.style.overflow = '';
}

function resetFakeProgress() {
  const bar = document.querySelector('.fake-progress-bar');
  bar.style.animation = 'none';
  void bar.offsetWidth; // force reflow to restart animation
  bar.style.animation = 'fillBar 3.5s ease forwards, shimmer 1.5s linear infinite';

  let percentVal = 1;
  loadingText.textContent = `Нәтиже есептелуде... ${percentVal}%`;
  clearInterval(window.__loadingInterval);
  window.__loadingInterval = setInterval(() => {
    percentVal += Math.floor(Math.random() * 7) + 1;
    if (percentVal >= 99) {
      percentVal = 99;
      loadingText.textContent = `Нәтиже есептелуде... ${percentVal}% (тоқтап қалды 😅)`;
      clearInterval(window.__loadingInterval);
    } else {
      loadingText.textContent = `Нәтиже есептелуде... ${percentVal}%`;
    }
  }, 250);
}

closeBtn.addEventListener('click', closePopup);

recalcBtn.addEventListener('click', () => {
  popup.classList.add('shake');
  resetFakeProgress();
  setTimeout(() => popup.classList.remove('shake'), 500);
});

overlay.addEventListener('click', (e) => {
  if (e.target === overlay) closePopup();
});

// ===================== INIT =====================
updateDisplay();
