const clockContainer = document.getElementById('clockContainer');
const addClockBtn = document.getElementById('addClockBtn');
const toggleAllBtn = document.getElementById('toggleAllBtn');
const fromZone = document.getElementById('fromZone');
const toZone = document.getElementById('toZone');
const convertBtn = document.getElementById('convertBtn');
const fromTime = document.getElementById('fromTime');
const result = document.getElementById('result');
const logList = document.getElementById('logList');
const timeSlider = document.getElementById('timeSlider');
const sliderLabels = document.getElementById('sliderLabels');

let allZones = Intl.supportedValuesOf('timeZone');
let clocks = [];
let analogGlobal = false;

function log(msg) {
  const li = document.createElement('li');
  li.textContent = `${new Date().toLocaleTimeString()}: ${msg}`;
  logList.prepend(li);
}

function populateZones(select) {
  allZones.forEach(z => {
    const opt = document.createElement('option');
    opt.value = opt.textContent = z;
    select.appendChild(opt);
  });
}
populateZones(fromZone);
populateZones(toZone);

addClockBtn.onclick = () => {
  const zone = prompt('Enter a timezone (e.g. Asia/Seoul)');
  if (!zone || !allZones.includes(zone)) return alert('Invalid timezone.');
  createClock(zone);
  log(`Added clock for ${zone}`);
};

toggleAllBtn.onclick = () => {
  analogGlobal = !analogGlobal;
  document.querySelectorAll('.clockCard').forEach(c => {
    c.dataset.mode = analogGlobal ? 'analog' : 'digital';
  });
};

function createClock(zone) {
  const card = document.createElement('div');
  card.className = 'clockCard';
  card.dataset.zone = zone;
  card.dataset.mode = analogGlobal ? 'analog' : 'digital';

  const header = document.createElement('div');
  header.className = 'clockHeader';
  const zoneName = zone.split('/').pop().replace('_', ' ');
  header.textContent = zoneName;

  const offset = document.createElement('span');
  offset.className = 'utcBadge';
  offset.title = `${zone} — ${getZoneName(zone)}`;
  header.appendChild(offset);

  const toggleBtn = document.createElement('button');
  toggleBtn.textContent = '⟳';
  toggleBtn.style.marginLeft = '8px';
  toggleBtn.onclick = () => {
    card.dataset.mode = card.dataset.mode === 'digital' ? 'analog' : 'digital';
  };
  header.appendChild(toggleBtn);

  const delBtn = document.createElement('button');
  delBtn.textContent = '✕';
  delBtn.style.marginLeft = '6px';
  delBtn.onclick = () => { card.remove(); log(`Removed ${zone}`); };
  header.appendChild(delBtn);

  const digital = document.createElement('div');
  digital.className = 'digitalTime';

  const analog = document.createElement('canvas');
  const ctx = analog.getContext('2d');

  card.append(header, digital, analog);
  clockContainer.appendChild(card);
  clocks.push({ card, zone, offset, digital, analog, ctx });
}

function getZoneName(zone) {
  const fmt = new Intl.DateTimeFormat('en', { timeZone: zone, timeZoneName: 'long' });
  return fmt.formatToParts(new Date()).find(p => p.type === 'timeZoneName').value;
}

function getOffsetString(zone) {
  const fmt = new Intl.DateTimeFormat('en', { timeZone: zone, timeZoneName: 'shortOffset' });
  const part = fmt.formatToParts(new Date()).find(p => p.type === 'timeZoneName').value;
  return part.replace('GMT', 'UTC');
}

function drawAnalog(ctx, date) {
  const r = 50;
  ctx.clearRect(0, 0, 120, 120);
  ctx.save();
  ctx.translate(60, 60);
  ctx.strokeStyle = '#222';
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();
  const sec = date.getSeconds();
  const min = date.getMinutes();
  const hr = date.getHours() % 12;
  const drawHand = (ang, len, w) => {
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.rotate(ang);
    ctx.lineTo(0, -len);
    ctx.stroke();
    ctx.rotate(-ang);
  };
  drawHand(hr * Math.PI / 6 + min * Math.PI / 360, r * 0.5, 3);
  drawHand(min * Math.PI / 30, r * 0.8, 2);
  ctx.strokeStyle = 'red';
  drawHand(sec * Math.PI / 30, r * 0.9, 1);
  ctx.restore();
}

function updateClocks() {
  const now = new Date();
  clocks.forEach(c => {
    const zoned = new Date(now.toLocaleString('en-US', { timeZone: c.zone }));
    c.offset.textContent = getOffsetString(c.zone);
    if (c.card.dataset.mode === 'digital') {
      c.digital.style.display = 'block';
      c.analog.style.display = 'none';
      c.digital.textContent = zoned.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    } else {
      c.digital.style.display = 'none';
      c.analog.style.display = 'block';
      drawAnalog(c.ctx, zoned);
    }
  });
  requestAnimationFrame(updateClocks);
}
updateClocks();

convertBtn.onclick = () => {
  const from = fromZone.value, to = toZone.value;
  if (!from || !to) return;
  const base = new Date(fromTime.value);
  const str = base.toLocaleString('en-US', { timeZone: from });
  const zoned = new Date(str);
  const out = new Date(zoned.toLocaleString('en-US', { timeZone: to }));
  result.textContent = out.toLocaleString();
  log(`Converted ${from} → ${to}: ${result.textContent}`);
};

timeSlider.oninput = e => {
  const mins = +e.target.value;
  const base = new Date();
  base.setHours(0, mins, 0, 0);
  const from = fromZone.value, to = toZone.value;
  if (!from || !to) return;
  const fromStr = base.toLocaleString('en-US', { timeZone: from });
  const toStr = new Date(fromStr).toLocaleString('en-US', { timeZone: to });
  sliderLabels.textContent = `${from}: ${fromStr.split(', ')[1]}  →  ${to}: ${toStr.split(', ')[1]}`;
};
