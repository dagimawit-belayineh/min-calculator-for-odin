let firstNumber = null;
let operator = null;
let displayValue = '0';
let awaitingNext = false;
let resultDisplayed = false;

const display = document.getElementById('display');

function updateDisplay() {
  display.textContent = displayValue;
}

function clearActiveOperator() {
  document.querySelectorAll('.operator').forEach(btn => btn.classList.remove('active'));
}

function add(a, b) { return a + b; }
function subtract(a, b) { return a - b; }
function multiply(a, b) { return a * b; }
function divide(a, b) { return a / b; }
function modulo(a, b) { return a % b; }

function operate(op, a, b) {
  a = Number(a);
  b = Number(b);
  switch (op) {
    case '+': return add(a, b);
    case '-': return subtract(a, b);
    case '\u00D7': return multiply(a, b);
    case '\u00F7':
      if (b === 0) return 'Nice try \uD83E\uDD21';
      return divide(a, b);
    case '%': return modulo(a, b);
    default: return null;
  }
}

function roundResult(num) {
  return Math.round(num * 1e10) / 1e10;
}

function handleDigit(digit) {
  if (resultDisplayed) {
    firstNumber = null;
    operator = null;
    displayValue = '0';
    awaitingNext = false;
    resultDisplayed = false;
  }
  if (awaitingNext) {
    displayValue = '0';
    awaitingNext = false;
  }
  if (displayValue === '0') {
    displayValue = digit;
  } else if (displayValue.length < 15) {
    displayValue += digit;
  }
  clearActiveOperator();
  updateDisplay();
}

function handleOperator(op) {
  if (resultDisplayed) {
    resultDisplayed = false;
  }
  if (operator && !awaitingNext) {
    const current = parseFloat(displayValue);
    const result = operate(operator, firstNumber, current);
    if (typeof result === 'string') {
      displayValue = result;
      firstNumber = null;
      operator = null;
      awaitingNext = false;
      clearActiveOperator();
      updateDisplay();
      return;
    }
    displayValue = String(roundResult(result));
    firstNumber = parseFloat(displayValue);
  } else {
    firstNumber = parseFloat(displayValue);
  }
  operator = op;
  awaitingNext = true;
  clearActiveOperator();
  const activeBtn = document.querySelector(`[data-op="${op}"]`);
  if (activeBtn) activeBtn.classList.add('active');
  updateDisplay();
}

function handleEquals() {
  if (firstNumber === null || operator === null || awaitingNext) return;
  const current = parseFloat(displayValue);
  const result = operate(operator, firstNumber, current);
  clearActiveOperator();
  if (typeof result === 'string') {
    displayValue = result;
    firstNumber = null;
    operator = null;
    awaitingNext = false;
    updateDisplay();
    return;
  }
  displayValue = String(roundResult(result));
  firstNumber = parseFloat(displayValue);
  operator = null;
  awaitingNext = false;
  resultDisplayed = true;
  updateDisplay();
}

function handleClear() {
  firstNumber = null;
  operator = null;
  displayValue = '0';
  awaitingNext = false;
  resultDisplayed = false;
  clearActiveOperator();
  updateDisplay();
}

function handleBackspace() {
  if (resultDisplayed) {
    handleClear();
    return;
  }
  if (awaitingNext) return;
  if (displayValue.length === 1 || (displayValue.length === 2 && displayValue.startsWith('-'))) {
    displayValue = '0';
  } else {
    displayValue = displayValue.slice(0, -1);
  }
  updateDisplay();
}

function handleDecimal() {
  if (resultDisplayed) {
    firstNumber = null;
    operator = null;
    displayValue = '0.';
    awaitingNext = false;
    resultDisplayed = false;
    clearActiveOperator();
    updateDisplay();
    return;
  }
  if (awaitingNext) {
    displayValue = '0.';
    awaitingNext = false;
    clearActiveOperator();
    updateDisplay();
    return;
  }
  if (!displayValue.includes('.')) {
    displayValue += '.';
  }
  updateDisplay();
}

function handleNegate() {
  if (displayValue === '0') return;
  if (displayValue.startsWith('-')) {
    displayValue = displayValue.slice(1);
  } else {
    displayValue = '-' + displayValue;
  }
  if (resultDisplayed) {
    firstNumber = parseFloat(displayValue);
  }
  updateDisplay();
}

document.querySelectorAll('.digit').forEach(btn => {
  btn.addEventListener('click', () => handleDigit(btn.dataset.digit));
});

document.querySelectorAll('.operator').forEach(btn => {
  btn.addEventListener('click', () => handleOperator(btn.dataset.op));
});

document.querySelector('[data-action="equals"]').addEventListener('click', handleEquals);
document.querySelector('[data-action="clear"]').addEventListener('click', handleClear);
document.querySelector('[data-action="backspace"]').addEventListener('click', handleBackspace);
document.querySelector('[data-action="decimal"]').addEventListener('click', handleDecimal);
document.querySelector('[data-action="negate"]').addEventListener('click', handleNegate);

document.addEventListener('keydown', (e) => {
  if (e.key >= '0' && e.key <= '9') {
    handleDigit(e.key);
  } else if (e.key === '.') {
    handleDecimal();
  } else if (e.key === '+' || e.key === '-' || e.key === '*' || e.key === '/') {
    const opMap = { '+': '+', '-': '-', '*': '\u00D7', '/': '\u00F7' };
    handleOperator(opMap[e.key]);
  } else if (e.key === 'Enter' || e.key === '=') {
    e.preventDefault();
    handleEquals();
  } else if (e.key === 'Backspace') {
    handleBackspace();
  } else if (e.key === 'Escape' || e.key === 'Delete') {
    handleClear();
  } else if (e.key === '%') {
    handleOperator('%');
  }
});
