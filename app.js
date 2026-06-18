const CHARS = {
  uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lowercase: 'abcdefghijklmnopqrstuvwxyz',
  numbers: '0123456789',
  symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?',
};

const passwordOutput = document.getElementById('passwordOutput');
const copyBtn = document.getElementById('copyBtn');
const copyIcon = document.getElementById('copyIcon');
const copyLabel = document.getElementById('copyLabel');
const strengthLabel = document.getElementById('strengthLabel');
const strengthFill = document.getElementById('strengthFill');
const lengthSlider = document.getElementById('lengthSlider');
const lengthValue = document.getElementById('lengthValue');
const generateBtn = document.getElementById('generateBtn');

const toggles = {
  uppercase: document.getElementById('uppercase'),
  lowercase: document.getElementById('lowercase'),
  numbers: document.getElementById('numbers'),
  symbols: document.getElementById('symbols'),
};

function getActiveCharsets() {
  const active = [];
  for (const [key, el] of Object.entries(toggles)) {
    if (el.checked) active.push(CHARS[key]);
  }
  return active;
}

function generatePassword() {
  const charsets = getActiveCharsets();
  if (charsets.length === 0) {
    passwordOutput.textContent = 'Select at least one option';
    updateStrength('');
    return '';
  }

  const length = parseInt(lengthSlider.value, 10);
  const allChars = charsets.join('');
  const array = new Uint32Array(length);
  crypto.getRandomValues(array);

  let password = '';
  for (let i = 0; i < length; i++) {
    password += allChars[array[i] % allChars.length];
  }

  const required = [];
  charsets.forEach((set, idx) => {
    const key = Object.keys(CHARS)[Object.values(CHARS).indexOf(set)];
    const randArr = new Uint32Array(1);
    crypto.getRandomValues(randArr);
    required.push(set[randArr[0] % set.length]);
  });

  const pwdArr = password.split('');
  const swapArr = new Uint32Array(required.length);
  crypto.getRandomValues(swapArr);
  required.forEach((char, i) => {
    pwdArr[swapArr[i] % length] = char;
  });

  password = pwdArr.join('');
  passwordOutput.textContent = password;
  updateStrength(password);
  return password;
}

function calculateStrength(password) {
  if (!password) return { level: '', score: 0, label: '—' };

  let score = 0;
  const len = password.length;

  if (len >= 8) score += 1;
  if (len >= 12) score += 1;
  if (len >= 16) score += 1;
  if (len >= 24) score += 1;
  if (/[a-z]/.test(password)) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^a-zA-Z0-9]/.test(password)) score += 1;

  const unique = new Set(password).size;
  if (unique / len > 0.7) score += 1;

  if (score <= 3) return { level: 'weak', score: 33, label: 'Weak' };
  if (score <= 6) return { level: 'fair', score: 66, label: 'Fair' };
  return { level: 'strong', score: 100, label: 'Strong' };
}

function updateStrength(password) {
  const { level, score, label } = calculateStrength(password);

  strengthLabel.textContent = label;
  strengthLabel.className = `strength-label${level ? ' ' + level : ''}`;
  strengthFill.style.width = `${score}%`;
  strengthFill.className = `strength-fill${level ? ' ' + level : ''}`;
}

async function copyPassword() {
  const password = passwordOutput.textContent;
  if (!password || password === 'Click Generate' || password.startsWith('Select')) return;

  try {
    await navigator.clipboard.writeText(password);
    copyBtn.classList.add('copied');
    copyIcon.textContent = '✓';
    copyLabel.textContent = 'Copied!';
    setTimeout(() => {
      copyBtn.classList.remove('copied');
      copyIcon.textContent = '📋';
      copyLabel.textContent = 'Copy';
    }, 2000);
  } catch {
    const textarea = document.createElement('textarea');
    textarea.value = password;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
    copyLabel.textContent = 'Copied!';
  }
}

lengthSlider.addEventListener('input', () => {
  lengthValue.textContent = lengthSlider.value;
  if (passwordOutput.textContent !== 'Click Generate') {
    generatePassword();
  }
});

Object.values(toggles).forEach(el => {
  el.addEventListener('change', () => {
    if (passwordOutput.textContent !== 'Click Generate') {
      generatePassword();
    }
  });
});

generateBtn.addEventListener('click', generatePassword);
copyBtn.addEventListener('click', copyPassword);

generatePassword();
