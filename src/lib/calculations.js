// =========================================================
//  FINANCIAL & INSTALLMENT CALCULATIONS (PKR & DATES)
// =========================================================

export function formatPKR(amount) {
  const num = Number(amount || 0);
  return 'Rs. ' + num.toLocaleString('en-PK');
}

export function getCleanMobileName(title) {
  if (!title) return 'mobile';
  // Strip out (8GB / 128GB), (128GB), (Agate Green), IMEI, RAM/ROM specs
  return title.replace(/\s*\([^)]*\)/g, '').replace(/[-–].*$/, '').trim();
}

// ---------------------------------------------------------
// ELEVENLABS NATURAL URDU NUMBER & SPEECH CONVERTER
// ---------------------------------------------------------
const URDU_ONES = ['', 'aik', 'do', 'theen', 'chaar', 'paanch', 'chhay', 'saath', 'aath', 'nau', 'das', 'gyarah', 'baarah', 'terah', 'chaudah', 'pandrah', 'solah', 'satrah', 'athaarah', 'unnees'];
const URDU_TENS = {
  20: 'bees', 21: 'ikkees', 22: 'baees', 23: 'teyees', 24: 'chaubees', 25: 'pachhees', 26: 'chhabbees', 27: 'sattaees', 28: 'atthaees', 29: 'untees',
  30: 'thees', 31: 'ikthees', 32: 'batthees', 33: 'tenthees', 34: 'chauthees', 35: 'painthees', 36: 'chhatthees', 37: 'sainthees', 38: 'arthees', 39: 'untaalees',
  40: 'chalees', 41: 'iktaalees', 42: 'bayaalees', 43: 'tentaalees', 44: 'chawalees', 45: 'paintaalees', 46: 'chhiyalees', 47: 'saintaalees', 48: 'artaalees', 49: 'unchnaas',
  50: 'pachaas', 51: 'ikyaawan', 52: 'baawan', 53: 'tirepan', 54: 'chawwan', 55: 'pachpan', 56: 'chhappan', 57: 'sattawan', 58: 'atthaawan', 59: 'unsath',
  60: 'saath', 61: 'iksath', 62: 'baasath', 63: 'tirasath', 64: 'chaunsath', 65: 'painsath', 66: 'chheyasath', 67: 'sadsath', 68: 'ardsath', 69: 'unhattar',
  70: 'sattar', 71: 'ikhattar', 72: 'bahattar', 73: 'tihattar', 74: 'chauhattar', 75: 'pachhattar', 76: 'chhihattar', 77: 'sathattar', 78: 'athattar', 79: 'unaasee',
  80: 'assee', 81: 'ikyaasee', 82: 'bayaasee', 83: 'tiraasee', 84: 'chauraasee', 85: 'pachaasee', 86: 'chhiyaasee', 87: 'sattaasee', 88: 'atthaasee', 89: 'nawasee',
  90: 'nabbay', 91: 'ikyaanway', 92: 'baanway', 93: 'tiraanway', 94: 'chauraanway', 95: 'pachaanway', 96: 'chhiyaanway', 97: 'sattaanway', 98: 'atthaanway', 99: 'ninaanway'
};

export function numberToUrduWords(n) {
  n = Math.round(Number(n));
  if (isNaN(n) || n === 0) return 'zero';
  if (n < 0) return 'minus ' + numberToUrduWords(Math.abs(n));

  let res = '';
  if (n >= 10000000) { // Crores
    const cr = Math.floor(n / 10000000);
    res += numberToUrduWords(cr) + ' karor ';
    n %= 10000000;
  }
  if (n >= 100000) { // Lakhs
    const lk = Math.floor(n / 100000);
    res += numberToUrduWords(lk) + ' laakh ';
    n %= 100000;
  }
  if (n >= 1000) { // Thousands
    const th = Math.floor(n / 1000);
    res += numberToUrduWords(th) + ' hazaar ';
    n %= 1000;
  }
  if (n >= 100) { // Hundreds
    const h = Math.floor(n / 100);
    res += (URDU_ONES[h] || h) + ' sau ';
    n %= 100;
  }
  if (n > 0) {
    if (n < 20) {
      res += URDU_ONES[n] + ' ';
    } else if (URDU_TENS[n]) {
      res += URDU_TENS[n] + ' ';
    } else {
      res += n + ' ';
    }
  }
  return res.trim().replace(/\s+/g, ' ');
}

export function formatPriceForVoice(amount) {
  const num = typeof amount === 'number' ? Math.round(amount) : Number(String(amount).replace(/[^0-9]/g, '')) || 0;
  return `${numberToUrduWords(num)} roopay`;
}

export function formatDateForVoice(timestamp) {
  if (!timestamp) return '';
  const d = new Date(timestamp);
  const day = d.getDate();
  const dayInUrdu = numberToUrduWords(day);
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  return `${dayInUrdu} ${months[d.getMonth()]}`;
}

// Master Speech-Enhancement Layer for ElevenLabs
export function enhanceTextForHumanVoice(rawText, gender = 'male') {
  if (!rawText) return '';
  let text = String(rawText);

  // 1. Remove Markdown characters
  text = text.replace(/[*_~`#]/g, '');

  // 2. Convert currency representations e.g. Rs. 3800, Rs 5000, 1000 PKR, 3,800 to Urdu words
  text = text.replace(/(?:Rs\.?|PKR)\s*([0-9,]+)/gi, (_, num) => {
    const cleanNum = Number(num.replace(/,/g, ''));
    return `${numberToUrduWords(cleanNum)} roopay`;
  });

  text = text.replace(/([0-9,]+)\s*(?:Rs\.?|PKR|roopay|rupees)/gi, (_, num) => {
    const cleanNum = Number(num.replace(/,/g, ''));
    return `${numberToUrduWords(cleanNum)} roopay`;
  });

  // 3. Convert standalone numbers e.g. 1000, 3800, 24000
  text = text.replace(/\b([0-9]+)\b/g, (_, num) => {
    // If it's a 4 digit year like 2026
    if (num === '2026') return 'do hazaar chhabbees';
    if (num === '2025') return 'do hazaar pachees';
    if (num.length > 5) return num; // phone number/IMEI, keep as is or space out
    const cleanNum = Number(num);
    return numberToUrduWords(cleanNum);
  });

  // 4. Adapt gender grammar
  text = adaptVoiceTextForGender(text, gender);

  // 5. Acronyms & Natural pronunciation
  text = text
    .replace(/\bAI\b/g, 'A I')
    .replace(/\bSMS\b/g, 'S M S')
    .replace(/\bOTP\b/g, 'O T P')
    .replace(/\bVIP\b/g, 'V I P');

  return text.trim().replace(/\s+/g, ' ');
}

export function adaptVoiceTextForGender(text, gender = 'male') {
  if (!text) return '';
  let result = text;
  if (gender === 'female') {
    result = result
      .replace(/baat kar raha hoon/gi, 'baat kar rahi hoon')
      .replace(/rabta kar raha hoon/gi, 'rabta kar rahi hoon')
      .replace(/bol raha hoon/gi, 'bol rahi hoon')
      .replace(/keh raha hoon/gi, 'keh rahi hoon')
      .replace(/unka assistant baat kar raha hoon/gi, 'unki assistant baat kar rahi hoon')
      .replace(/unka AI assistant/gi, 'unki AI assistant')
      .replace(/bhai baat kar raha hoon/gi, 'sister baat kar rahi hoon');
  } else {
    result = result
      .replace(/baat kar rahi hoon/gi, 'baat kar raha hoon')
      .replace(/rabta kar rahi hoon/gi, 'rabta kar raha hoon')
      .replace(/bol rahi hoon/gi, 'bol raha hoon')
      .replace(/keh rahi hoon/gi, 'keh raha hoon')
      .replace(/unki assistant baat kar rahi hoon/gi, 'unka assistant baat kar raha hoon')
      .replace(/unki AI assistant/gi, 'unka AI assistant')
      .replace(/sister baat kar rahi hoon/gi, 'bhai baat kar raha hoon');
  }
  return result;
}

export function formatDate(timestamp) {
  if (!timestamp) return '—';
  const d = new Date(timestamp);
  return d.toLocaleDateString('en-PK', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateInput(timestamp) {
  if (!timestamp) return '';
  const d = new Date(timestamp);
  return d.toISOString().split('T')[0];
}

export function parseDateInput(dateStr) {
  if (!dateStr) return Date.now();
  return new Date(dateStr).getTime();
}

export function addMonths(timestamp, count) {
  const d = new Date(timestamp);
  d.setMonth(d.getMonth() + count);
  return d.getTime();
}

/**
 * Calculate Monthly Installment Amount directly
 */
export function calculateMonthlyInstallment(mobilePrice, downPayment, months, markupRateAnnual = 20) {
  const price = Number(mobilePrice || 0);
  const advance = Number(downPayment || 0);
  const duration = Number(months || 6) || 1;
  const markupPercent = Number(markupRateAnnual || 20);

  const financedPrincipal = Math.max(0, price - advance);
  const totalMarkup = Math.round((financedPrincipal * (markupPercent / 100) * (duration / 12)));
  const totalPayable = financedPrincipal + totalMarkup;
  return Math.ceil(totalPayable / duration);
}

/**
 * Calculate Installment Plan Details
 */
export function calculateInstallmentPlan({
  mobilePrice = 0,
  downPayment = 0,
  months = 6,
  markupRateAnnual = 20,
}) {
  const price = Number(mobilePrice);
  const advance = Number(downPayment);
  const duration = Number(months) || 1;
  const markupPercent = Number(markupRateAnnual);

  const financedPrincipal = Math.max(0, price - advance);
  const totalMarkup = Math.round((financedPrincipal * (markupPercent / 100) * (duration / 12)));
  const totalPayable = financedPrincipal + totalMarkup;
  const monthlyInstallment = Math.ceil(totalPayable / duration);

  return {
    mobilePrice: price,
    downPayment: advance,
    financedPrincipal,
    markupPercent,
    totalMarkup,
    totalPayable,
    monthlyInstallment,
    months: duration,
  };
}

/**
 * Generate Monthly Installment Schedule
 */
export function generateSchedule({
  months = 6,
  monthlyInstallment = 0,
  startDate = Date.now(),
}) {
  const schedule = [];
  for (let i = 1; i <= months; i++) {
    schedule.push({
      installmentNumber: i,
      dueDate: addMonths(startDate, i),
      amountDue: monthlyInstallment,
      amountPaid: 0,
      paidDate: null,
      status: 'unpaid',
      receiptNumber: null,
      notes: '',
    });
  }
  return schedule;
}

/**
 * Compute Overdue Statuses
 */
export function refreshScheduleStatuses(schedule = []) {
  const now = Date.now();
  return schedule.map((item) => {
    if (item.status === 'paid') return item;
    if (item.dueDate < now) {
      return { ...item, status: 'overdue' };
    }
    return item;
  });
}
