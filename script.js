const expressionEl = document.getElementById('expression');
const resultEl = document.getElementById('result');
const keys = document.querySelectorAll('button.key');
const clearBtn = document.getElementById('clearBtn');
const delBtn = document.getElementById('delBtn');
const sciKeys = document.getElementById('sciKeys');
const sciToggle = document.getElementById('sciToggle');

const historyBtn = document.getElementById('historyBtn');
const historyPanel = document.getElementById('historyPanel');
const closeHistory = document.getElementById('closeHistory');
const historyList = document.getElementById('historyList');

let expr = '';
const MAX_LEN = 100;
let history = [];

/* ---------- Rendering ---------- */
function render() {
  expressionEl.textContent = expr || '0';
  const preview = tryEvaluate(expr);
  if (preview === null) {
    resultEl.textContent = '';
    resultEl.classList.add('preview');
  } else {
    resultEl.textContent = preview;
    resultEl.classList.remove('preview');
  }
}

/* ---------- Expression Conversion ---------- */
function toJsExpression(s) {
  return s
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/%/g, '/100')
    .replace(/π/g, 'Math.PI')
    .replace(/\be\b/g, 'Math.E')
    .replace(/sin\(/g, 'Math.sin((Math.PI/180)*')
    .replace(/cos\(/g, 'Math.cos((Math.PI/180)*')
    .replace(/tan\(/g, 'Math.tan((Math.PI/180)*')
    .replace(/log\(/g, 'Math.log10(')
    .replace(/ln\(/g, 'Math.log(')
    .replace(/sqrt\(/g, 'Math.sqrt(')
    .replace(/\^/g, '**')
    .replace(/(\d+)!/g, (_, n) => factorial(Number(n)));
}

function factorial(n) {
  if (n < 0) return NaN;
  let res = 1;
  for (let i = 2; i <= n; i++) res *= i;
  return res;
}

/* ---------- Evaluation ---------- */
function tryEvaluate(s) {
  if (!s.trim() || s.length > MAX_LEN) return null;
  try {
    const val = Function('return ' + toJsExpression(s))();
    return isFinite(val) ? roundSmart(val, 12) : null;
  } catch {
    return null;
  }
}

function roundSmart(num, maxDecimals) {
  return Number.isInteger(num)
    ? num
    : parseFloat(num.toFixed(maxDecimals)).toString();
}

/* ---------- Editing Expression ---------- */
function appendChar(ch) {
  if (expr.length < MAX_LEN) {
    expr += ch;
    render();
  }
}
function clearAll() { expr = ''; render(); }
function backspace() { expr = expr.slice(0, -1); render(); }

/* ---------- Evaluate ---------- */
function evaluateNow() {
  let open = (expr.match(/\(/g) || []).length;
  let close = (expr.match(/\)/g) || []).length;
  while (open > close) { expr += ')'; close++; }

  const out = tryEvaluate(expr);
  if (out !== null) {
    resultEl.textContent = out;
    resultEl.classList.remove('preview');

    history.push({ exp: expr, res: out });
    updateHistory();

    // update expr to result for chaining
    expr = out.toString();
  }
}

/* ---------- History Panel ---------- */
function updateHistory() {
  historyList.innerHTML = '';
  history.slice().reverse().forEach(item => {
    const div = document.createElement('div');
    div.className = 'history-item';
    div.innerHTML = `<span class="history-exp">${item.exp}</span>
                     <span class="history-res">${item.res}</span>`;
    div.addEventListener('click', () => {
      expr = item.res.toString();
      render();
      historyPanel.classList.remove('active');
    });
    historyList.appendChild(div);
  });
}

/* ---------- Key Bindings ---------- */
keys.forEach(btn => {
  if (!btn.classList.contains('fn')) {
    btn.addEventListener('click', () => {
      const val = btn.dataset.value;
      if (val === '=') evaluateNow();
      else appendChar(val);
    });
  }
});

document.querySelectorAll('.fn').forEach(btn => {
  btn.addEventListener('click', () => {
    let func = btn.dataset.func;
    if (func.endsWith('(')) {
      appendChar(func + ')');
      expr = expr.slice(0, -1); // keep cursor inside
    } else {
      appendChar(func);
    }
  });
});

/* ---------- Buttons ---------- */
clearBtn.addEventListener('click', clearAll);
delBtn.addEventListener('click', backspace);

sciToggle.addEventListener('change', () => {
  sciKeys.classList.toggle('active', sciToggle.checked);
});

/* ---------- History ---------- */
historyBtn.addEventListener('click', () => {
  historyPanel.classList.add('active');
});
closeHistory.addEventListener('click', () => {
  historyPanel.classList.remove('active');
});

// Close history when clicking outside
document.addEventListener('click', (e) => {
  if (historyPanel.classList.contains('active') &&
      !historyPanel.contains(e.target) &&
      e.target !== historyBtn) {
    historyPanel.classList.remove('active');
  }
});

/* ---------- Keyboard Support ---------- */
document.addEventListener('keydown', (e) => {
  if ((e.key >= '0' && e.key <= '9') || ['+', '-', '*', '/', '.', '(', ')'].includes(e.key)) {
    appendChar(e.key);
  } else if (e.key === 'Enter') {
    e.preventDefault();
    evaluateNow();
  } else if (e.key === 'Backspace') {
    backspace();
  }
});

render();
