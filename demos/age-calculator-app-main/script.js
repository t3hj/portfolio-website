// Age calculator script
(function(){
  const form = document.getElementById('age-form');
  const dayInput = document.getElementById('day');
  const monthInput = document.getElementById('month');
  const yearInput = document.getElementById('year');

  const yearsEl = document.getElementById('years');
  const monthsEl = document.getElementById('months');
  const daysEl = document.getElementById('days');
  const statusEl = document.getElementById('age-status');

  function setError(fieldName, message){
    const el = document.querySelector(`.error[data-for="${fieldName}"]`);
    if(el) el.textContent = message || '';
    // The error is the field's description, and the field is
    // marked invalid while it stands: written into a bare span
    // beside the field, it announced nothing to a screen
    // reader, and focus stayed on Calculate.
    const input = document.getElementById(fieldName);
    if(input){
      if(message) input.setAttribute('aria-invalid', 'true');
      else input.removeAttribute('aria-invalid');
    }
  }

  function focusFirstError(){
    for(const field of ['day','month','year']){
      const el = document.querySelector(`.error[data-for="${field}"]`);
      if(el && el.textContent){
        document.getElementById(field).focus({ preventScroll: true });
        return;
      }
    }
  }

  function clearErrors(){
    ['day','month','year'].forEach(f => setError(f, ''));
  }

  function isValidDate(y,m,d){
    const dt = new Date(y,m-1,d);
    return dt && dt.getFullYear() === y && (dt.getMonth() === m-1) && dt.getDate() === d;
  }

  function daysInMonth(year, month){
    return new Date(year, month, 0).getDate();
  }

  function calculateAge(fromDate, toDate){
    function utcDate(year, month, day){
      const date = new Date(0);
      date.setUTCFullYear(year, month, day);
      date.setUTCHours(0,0,0,0);
      return date;
    }
    const birthYear = fromDate.getFullYear(), birthMonth = fromDate.getMonth(), birthDay = fromDate.getDate();
    const end = utcDate(toDate.getFullYear(), toDate.getMonth(), toDate.getDate());
    let totalMonths = (toDate.getFullYear() - birthYear) * 12 + toDate.getMonth() - birthMonth;
    function anchor(months){
      const first = utcDate(birthYear, birthMonth + months, 1);
      const last = utcDate(first.getUTCFullYear(), first.getUTCMonth() + 1, 0).getUTCDate();
      return utcDate(first.getUTCFullYear(), first.getUTCMonth(), Math.min(birthDay, last));
    }
    if(anchor(totalMonths) > end) totalMonths -= 1;
    return {years: Math.floor(totalMonths / 12), months: totalMonths % 12,
      days: Math.round((end - anchor(totalMonths)) / 86400000)};
  }

  // A slow animation from the last calculation must not overwrite
  // the new one: submitting again while the numbers were still
  // counting left the first run's frames landing after the second
  // had finished, printing an age nobody asked for.
  let animationRun = 0;
  // Calculating the same age twice set the status live
  // region to the text it already held, announcing
  // nothing the second time. It clears and lands again
  // next frame; a newer message (or retiring the result)
  // in between still wins over the pending repeat.
  let sayRun = 0;
  function say(text){
    if(!statusEl) return;
    if(statusEl.textContent === text && text){
      const run = ++sayRun;
      statusEl.textContent = '';
      requestAnimationFrame(() => {
        if(sayRun === run) statusEl.textContent = text;
      });
    } else {
      sayRun += 1;
      statusEl.textContent = text;
    }
  }
  function retireResult(){
    animationRun += 1;
    sayRun += 1;
    if(statusEl) statusEl.textContent = '';
    yearsEl.textContent = '--';
    monthsEl.textContent = '--';
    daysEl.textContent = '--';
  }

  function animateValue(el, start, end, duration=800){
    const run = animationRun;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { el.textContent = String(end); return; }
    const startTime = performance.now();
    const range = end - start;
    if(range === 0) { el.textContent = String(end); return; }
    function step(now){
      if(run !== animationRun) return;
      const t = Math.min(1, (now - startTime)/duration);
      const ease = t<.5 ? 2*t*t : -1 + (4 - 2*t)*t; // easeInOut
      const val = Math.round(start + range * ease);
      el.textContent = String(val);
      if(t < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  [['day', dayInput], ['month', monthInput], ['year', yearInput]].forEach(([field, input]) => {
    input.addEventListener('input', () => { retireResult(); setError(field, ''); });
  });

  form.addEventListener('submit', function(e){
    e.preventDefault();
    clearErrors();

    // Digits are the date: a number input happily carries "1e1"
    // and "2e3", and Number() read them as the 10th and the year
    // 2000 — an age for a birth date nobody typed.
    const digitsOnly = (value) => (/^\d+$/.test(value.trim()) ? Number(value.trim()) : NaN);
    const day = digitsOnly(dayInput.value);
    const month = digitsOnly(monthInput.value);
    const year = digitsOnly(yearInput.value);

    let hasError = false;

    if(!dayInput.value.trim()){ setError('day', "This field is required"); hasError = true; }
    if(!monthInput.value.trim()){ setError('month', "This field is required"); hasError = true; }
    if(!yearInput.value.trim()){ setError('year', "This field is required"); hasError = true; }

    if(hasError){ retireResult(); focusFirstError(); return; }

    if(!(Number.isInteger(day) && day >= 1 && day <= 31)){ setError('day', 'Must be a valid day'); hasError = true; }
    if(!(Number.isInteger(month) && month >=1 && month <=12)){ setError('month', 'Must be a valid month'); hasError = true; }
    // A two-digit year is ambiguous, not future: "99" was refused
    // as "Must be in the past", sending the reader to fix the
    // wrong thing. Three digits is the same ambiguity a digit
    // longer: "999" was accepted and aged a thousand years.
    if(!Number.isInteger(year) || year > new Date().getFullYear()){ setError('year', 'Must be in the past'); hasError = true; }
    else if(year < 1000){ setError('year', 'Use a four-digit year'); hasError = true; }

    if(hasError){ retireResult(); focusFirstError(); return; }

    if(!isValidDate(year, month, day)){
      setError('day', 'Must be a valid date');
      setError('month', 'Must be a valid date');
      setError('year', 'Must be a valid date');
      retireResult();
      focusFirstError();
      return;
    }

    const birth = new Date(year, month-1, day);
    const now = new Date();
    if(birth > now){ setError('year','Must be in the past'); retireResult(); focusFirstError(); return; }

    const age = calculateAge(birth, now);
    animationRun += 1;
    // The count-up is visual only: inside a live region it
    // was read aloud frame by frame. The finished age is
    // announced once, in words, beside the animation.
    if(statusEl){
      const part = (value, unit) => value + ' ' + unit + (value === 1 ? '' : 's');
      say('Age: ' + part(age.years, 'year') + ', '
        + part(age.months, 'month') + ', ' + part(age.days, 'day') + '.');
    }

    // animate from current displayed values (if numeric) else from 0
    const currentYears = parseInt(yearsEl.textContent, 10);
    const currentMonths = parseInt(monthsEl.textContent, 10);
    const currentDays = parseInt(daysEl.textContent, 10);

    animateValue(yearsEl, Number.isFinite(currentYears) ? currentYears : 0, age.years);
    animateValue(monthsEl, Number.isFinite(currentMonths) ? currentMonths : 0, age.months);
    animateValue(daysEl, Number.isFinite(currentDays) ? currentDays : 0, age.days);
  });

})();

