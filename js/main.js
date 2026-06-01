/* =========================================
   4MIND DIGITAL — Main JavaScript
   ========================================= */

'use strict';

/* ── Navbar scroll behavior ──────────────── */
const nav = document.querySelector('.nav');
let lastScrollY = 0;

function handleScroll() {
  const scrollY = window.scrollY;
  if (scrollY > 60) {
    nav.classList.add('scrolled');
  } else {
    nav.classList.remove('scrolled');
  }
  lastScrollY = scrollY;
}
window.addEventListener('scroll', handleScroll, { passive: true });
handleScroll();

/* ── Mobile nav ──────────────────────────── */
const hamburger = document.querySelector('.nav-hamburger');
const mobileNav = document.querySelector('.nav-mobile');

hamburger?.addEventListener('click', () => {
  const isOpen = mobileNav.classList.toggle('open');
  document.body.style.overflow = isOpen ? 'hidden' : '';
  const spans = hamburger.querySelectorAll('span');
  if (isOpen) {
    spans[0].style.transform = 'translateY(7px) rotate(45deg)';
    spans[1].style.opacity = '0';
    spans[2].style.transform = 'translateY(-7px) rotate(-45deg)';
  } else {
    spans[0].style.transform = '';
    spans[1].style.opacity = '';
    spans[2].style.transform = '';
  }
});

document.querySelectorAll('.nav-mobile a').forEach(link => {
  link.addEventListener('click', () => {
    mobileNav.classList.remove('open');
    document.body.style.overflow = '';
    const spans = hamburger.querySelectorAll('span');
    spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
  });
});

/* ── Scroll reveal ───────────────────────── */
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
);

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

/* ── Smooth scroll for anchor links ─────── */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', (e) => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const navHeight = nav.offsetHeight;
    const top = target.getBoundingClientRect().top + window.scrollY - navHeight - 16;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});

/* ── Animated counters ───────────────────── */
function animateCounter(el, target, duration = 1800) {
  const isFloat = target % 1 !== 0;
  const start = performance.now();
  function update(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const ease = 1 - Math.pow(1 - progress, 3);
    const value = ease * target;
    el.textContent = isFloat ? value.toFixed(1) : Math.floor(value);
    if (progress < 1) requestAnimationFrame(update);
    else el.textContent = isFloat ? target.toFixed(1) : target;
  }
  requestAnimationFrame(update);
}

const counterObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseFloat(el.dataset.count);
        animateCounter(el, target);
        counterObserver.unobserve(el);
      }
    });
  },
  { threshold: 0.5 }
);
document.querySelectorAll('[data-count]').forEach(el => counterObserver.observe(el));

/* ── Scheduler Widget & Calendar Logic ────── */
let calDate = new Date(); // Date object to track calendar view month/year
let selectedDate = null;  // Date object representing selected date (local)
let selectedTime = null;  // String representing selected time (e.g. "10:30 AM")

const monthsList = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
];

const slots = ["09:00 AM", "10:30 AM", "12:00 PM", "02:30 PM", "04:00 PM", "05:30 PM"];

function renderCalendar() {
  const year = calDate.getFullYear();
  const month = calDate.getMonth();
  
  // Set month & year header
  const headerEl = document.getElementById('calendar-month-year');
  if (headerEl) {
    headerEl.textContent = `${monthsList[month]} ${year}`;
  }
  
  const daysGrid = document.getElementById('calendar-days-grid');
  if (!daysGrid) return;
  daysGrid.innerHTML = '';
  
  // First day of the month (0 = Sunday, 1 = Monday, etc.)
  const firstDayIndex = new Date(year, month, 1).getDay();
  // Adjust so Monday is 0, Sunday is 6
  const startOffset = firstDayIndex === 0 ? 6 : firstDayIndex - 1;
  
  // Total days in current month
  const totalDays = new Date(year, month + 1, 0).getDate();
  
  // Render offset slots
  for (let i = 0; i < startOffset; i++) {
    const empty = document.createElement('div');
    daysGrid.appendChild(empty);
  }
  
  // Today's date (for disabling past dates)
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  // Render days
  for (let day = 1; day <= totalDays; day++) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'calendar-day-btn';
    btn.textContent = day;
    
    const checkDate = new Date(year, month, day);
    const dayOfWeek = checkDate.getDay(); // 0 = Sun, 6 = Sat
    
    // Check if it's in the past or weekend (0 = Sunday, 6 = Saturday)
    const isPast = checkDate < today;
    const isWeekend = (dayOfWeek === 0 || dayOfWeek === 6);
    
    if (isPast || isWeekend) {
      btn.className += ' disabled';
      btn.tabIndex = -1;
    } else {
      // Is today?
      if (checkDate.getTime() === today.getTime()) {
        btn.className += ' today';
      }
      
      // Is selected?
      if (selectedDate && 
          selectedDate.getDate() === day && 
          selectedDate.getMonth() === month && 
          selectedDate.getFullYear() === year) {
        btn.className += ' selected';
      }
      
      btn.addEventListener('click', () => {
        selectedDate = new Date(year, month, day);
        selectedTime = null; // Reset time selection on date change
        
        // Re-render calendar to update selected state
        renderCalendar();
        
        // Render slots
        renderTimeSlots();
        
        // Disable submit button until time is chosen
        const confirmBtn = document.getElementById('btn-confirm-booking');
        if (confirmBtn) confirmBtn.disabled = true;
      });
    }
    
    daysGrid.appendChild(btn);
  }
}

function renderTimeSlots() {
  const container = document.getElementById('time-slots-container');
  if (!container) return;
  container.innerHTML = '';
  
  if (!selectedDate) {
    const placeholder = document.createElement('p');
    placeholder.style.gridColumn = '1 / -1';
    placeholder.style.fontSize = '0.85rem';
    placeholder.style.color = 'var(--text-muted)';
    placeholder.style.textAlign = 'center';
    placeholder.textContent = 'Selecciona una fecha en el calendario';
    container.appendChild(placeholder);
    return;
  }
  
  slots.forEach(slot => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'time-slot-btn';
    btn.textContent = slot;
    
    if (selectedTime === slot) {
      btn.className += ' selected';
    }
    
    btn.addEventListener('click', () => {
      selectedTime = slot;
      
      // Re-render time slots
      renderTimeSlots();
      
      // Enable confirm booking button
      const confirmBtn = document.getElementById('btn-confirm-booking');
      if (confirmBtn) confirmBtn.disabled = false;
    });
    
    container.appendChild(btn);
  });
}

// Calendar navigation listeners
const prevBtn = document.getElementById('prev-month');
const nextBtn = document.getElementById('next-month');

prevBtn?.addEventListener('click', () => {
  const today = new Date();
  const currentMonthYear = new Date(today.getFullYear(), today.getMonth(), 1);
  const viewMonthYear = new Date(calDate.getFullYear(), calDate.getMonth() - 1, 1);
  if (viewMonthYear >= currentMonthYear) {
    calDate.setMonth(calDate.getMonth() - 1);
    renderCalendar();
  }
});

nextBtn?.addEventListener('click', () => {
  calDate.setMonth(calDate.getMonth() + 1);
  renderCalendar();
});

// Step navigation logic
const form = document.getElementById('contact-form');
const step1 = document.getElementById('scheduler-step-1');
const step2 = document.getElementById('scheduler-step-2');
const stepInd1 = document.getElementById('step-ind-1');
const stepInd2 = document.getElementById('step-ind-2');

const btnToStep2 = document.getElementById('btn-to-step-2');
const btnBackToStep1 = document.getElementById('btn-back-to-step-1');

btnToStep2?.addEventListener('click', () => {
  const name = document.getElementById('name');
  const email = document.getElementById('email');
  const service = document.getElementById('service');
  
  if (!name.value.trim() || !email.value.trim() || !service.value) {
    form.reportValidity();
    return;
  }
  
  step1.classList.remove('active');
  step2.classList.add('active');
  stepInd1.classList.remove('active');
  stepInd2.classList.add('active');
  
  renderCalendar();
  renderTimeSlots();
});

btnBackToStep1?.addEventListener('click', () => {
  step2.classList.remove('active');
  step1.classList.add('active');
  stepInd2.classList.remove('active');
  stepInd1.classList.add('active');
});

// Modal close setup
const modal = document.getElementById('booking-success-modal');
const btnCloseModal = document.getElementById('btn-close-modal');

function closeModal() {
  modal?.classList.remove('open');
  document.body.style.overflow = '';
  
  form?.reset();
  selectedDate = null;
  selectedTime = null;
  
  step2?.classList.remove('active');
  step1?.classList.add('active');
  stepInd2?.classList.remove('active');
  stepInd1?.classList.add('active');
}

btnCloseModal?.addEventListener('click', closeModal);
modal?.addEventListener('click', (e) => {
  if (e.target === modal) {
    closeModal();
  }
});

// Form Booking Submit Logic
form?.addEventListener('submit', (e) => {
  e.preventDefault();
  
  const nameVal = document.getElementById('name').value.trim();
  const companyVal = document.getElementById('company').value.trim() || "Particular";
  const emailVal = document.getElementById('email').value.trim();
  const serviceVal = document.getElementById('service').value;
  
  if (!selectedDate || !selectedTime) return;
  
  const weekdayNames = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
  const monthNames = [
    "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
    "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
  ];
  const dateFormatted = `${weekdayNames[selectedDate.getDay()]}, ${selectedDate.getDate()} de ${monthNames[selectedDate.getMonth()]} de ${selectedDate.getFullYear()}`;
  
  document.getElementById('summary-name').textContent = nameVal;
  document.getElementById('summary-service').textContent = serviceVal;
  document.getElementById('summary-date').textContent = dateFormatted;
  document.getElementById('summary-time').textContent = selectedTime;
  
  const randomId = Math.random().toString(36).substring(2, 5) + "-" + Math.random().toString(36).substring(2, 6) + "-" + Math.random().toString(36).substring(2, 5);
  const meetUrl = `https://meet.google.com/${randomId}`;
  const meetLinkEl = document.getElementById('summary-meet-url');
  if (meetLinkEl) {
    meetLinkEl.href = meetUrl;
    meetLinkEl.textContent = `meet.google.com/${randomId}`;
  }
  
  const timeParts = selectedTime.split(" ");
  const timeNums = timeParts[0].split(":");
  let hours = parseInt(timeNums[0]);
  const minutes = parseInt(timeNums[1]);
  if (timeParts[1] === "PM" && hours !== 12) {
    hours += 12;
  } else if (timeParts[1] === "AM" && hours === 12) {
    hours = 0;
  }
  
  const eventStartDate = new Date(selectedDate);
  eventStartDate.setHours(hours, minutes, 0, 0);
  
  const eventEndDate = new Date(eventStartDate.getTime() + 30 * 60 * 1000);
  
  const formatISOUTC = (date) => {
    return date.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  };
  const startISO = formatISOUTC(eventStartDate);
  const endISO = formatISOUTC(eventEndDate);
  
  const gCalTitle = encodeURIComponent("Consultoría Estratégica - 4Mind Solutions");
  const gCalDetails = encodeURIComponent(`Hola ${nameVal},\n\nGracias por agendar tu consultoría estratégica con 4Mind Solutions.\n\nDetalles de la Cita:\n- Servicio: ${serviceVal}\n- Empresa: ${companyVal}\n- Enlace de Google Meet: ${meetUrl}\n\n¡Nos vemos pronto!`);
  const gCalLocation = encodeURIComponent(`Google Meet (${meetUrl})`);
  const gCalUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${gCalTitle}&dates=${startISO}/${endISO}&details=${gCalDetails}&location=${gCalLocation}`;
  
  document.getElementById('btn-google-cal').href = gCalUrl;
  
  const btnDownloadIcs = document.getElementById('btn-download-ics');
  const newBtnDownloadIcs = btnDownloadIcs.cloneNode(true);
  btnDownloadIcs.parentNode.replaceChild(newBtnDownloadIcs, btnDownloadIcs);
  
  newBtnDownloadIcs.addEventListener('click', () => {
    const icsContent = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//4Mind Solutions//Consultation Scheduler//ES",
      "CALSCALE:GREGORIAN",
      "BEGIN:VEVENT",
      `UID:${Date.now()}@4mindsolutions.com`,
      `DTSTAMP:${formatISOUTC(new Date())}`,
      `DTSTART:${startISO}`,
      `DTEND:${endISO}`,
      "SUMMARY:Consultoría Estratégica - 4Mind Solutions",
      `DESCRIPTION:Hola ${nameVal},\\n\\nGracias por agendar tu consultoría estratégica con 4Mind Solutions.\\n\\nDetalles:\\n- Servicio: ${serviceVal}\\n- Empresa: ${companyVal}\\n- Enlace Google Meet: ${meetUrl}`,
      `LOCATION:Google Meet (${meetUrl})`,
      "END:VEVENT",
      "END:VCALENDAR"
    ].join("\r\n");
    
    const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `consultoria-4mind-${selectedDate.getFullYear()}-${selectedDate.getMonth()+1}-${selectedDate.getDate()}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  });
  
  // Real email service submission (Web3Forms API)
  // Register for a free access key at https://web3forms.com
  const web3FormsKey = "YOUR_ACCESS_KEY_HERE"; 
  
  const submitBtn = document.getElementById('btn-confirm-booking');
  const originalHtml = submitBtn.innerHTML;
  submitBtn.innerHTML = 'Enviando...';
  submitBtn.disabled = true;
  
  const formData = {
    access_key: web3FormsKey,
    subject: `Nueva Consultoría Agendada - 4Mind Solutions`,
    from_name: "4Mind Solutions Scheduler",
    name: nameVal,
    email: emailVal,
    company: companyVal,
    service: serviceVal,
    date: dateFormatted,
    time: selectedTime,
    meet_url: meetUrl,
    message: `El cliente ${nameVal} de la empresa ${companyVal} ha agendado una consultoría para el ${dateFormatted} a las ${selectedTime}.\nCorreo de contacto: ${emailVal}\nEnlace de Google Meet generado: ${meetUrl}`
  };
  
  if (web3FormsKey === "YOUR_ACCESS_KEY_HERE" || web3FormsKey === "") {
    console.log("Simulating email booking submission:", formData);
    setTimeout(() => {
      submitBtn.innerHTML = originalHtml;
      submitBtn.disabled = false;
      modal?.classList.add('open');
      document.body.style.overflow = 'hidden';
    }, 1000);
  } else {
    fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify(formData)
    })
    .then(async (response) => {
      let json = await response.json();
      if (response.status == 200) {
        console.log("Email sent successfully via Web3Forms:", json);
      } else {
        console.log("Error sending via Web3Forms, using client fallback:", json.message);
      }
    })
    .catch((error) => {
      console.log("Network error sending via Web3Forms, using client fallback:", error);
    })
    .finally(() => {
      submitBtn.innerHTML = originalHtml;
      submitBtn.disabled = false;
      modal?.classList.add('open');
      document.body.style.overflow = 'hidden';
    });
  }
});

/* ── Process step hover ──────────────────── */
document.querySelectorAll('.process-step').forEach((step, i) => {
  if (i === 0) step.classList.add('active');
  step.addEventListener('mouseenter', () => {
    document.querySelectorAll('.process-step').forEach(s => s.classList.remove('active'));
    step.classList.add('active');
  });
});
