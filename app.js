let lang = 'en';
let state = 'kl';
function fmt(iso) {
  if (!iso) return '-';
  let d = new Date(iso);
  return d.toLocaleTimeString('en-MY', {hour: '2-digit', minute: '2-digit'});
}
function fmtRange(o) {
  if (!o) return '-';
  return fmt(o.start) + ' - ' + fmt(o.end);
}
async function loadApp() {
  let langData = await (await fetch(`data/${lang}.json`)).json();
  let dateVal = document.getElementById('dateInput').value;
  let pData = await (await fetch(`data/panchang_${state}.json`)).json();
  let day = pData[dateVal];
  if (!day) { document.getElementById('dateText').textContent = 'No data for this date'; return; }
  document.getElementById('title').textContent = langData.title;
  document.getElementById('selectLabel').textContent = langData.select_state;
  document.getElementById('l_tithi').textContent = langData.tithi;
  document.getElementById('l_nakshatra').textContent = langData.nakshatra;
  document.getElementById('l_yoga').textContent = langData.yoga;
  document.getElementById('l_karana').textContent = langData.karana;
  document.getElementById('l_sunrise').textContent = langData.sunrise;
  document.getElementById('l_sunset').textContent = langData.sunset;
  document.getElementById('l_rahu').textContent = langData.rahu;
  document.getElementById('l_yamagandam').textContent = langData.yamagandam;
  document.getElementById('l_gulika').textContent = langData.gulika;
  document.getElementById('dateText').textContent = dateVal + ' - ' + (day.vara_en || '');
  document.getElementById('v_tithi').textContent = day.tithi && day.tithi[0] ? day.tithi[0].name : '-';
  document.getElementById('v_nakshatra').textContent = day.nakshatra && day.nakshatra[0] ? day.nakshatra[0].name : '-';
  document.getElementById('v_yoga').textContent = day.yoga && day.yoga[0] ? day.yoga[0].name : '-';
  document.getElementById('v_karana').textContent = day.karana && day.karana[0] ? day.karana[0].name : '-';
  document.getElementById('v_sunrise').textContent = fmt(day.sunrise);
  document.getElementById('v_sunset').textContent = fmt(day.sunset);
  document.getElementById('v_rahu').textContent = fmtRange(day.muhurta ? day.muhurta.rahu_kalam : null);
  document.getElementById('v_yamagandam').textContent = fmtRange(day.muhurta ? day.muhurta.yamaganda : null);
  document.getElementById('v_gulika').textContent = fmtRange(day.muhurta ? day.muhurta.gulika_kalam : null);
}
document.getElementById('langBtn').addEventListener('click', () => {
  lang = (lang === 'en' ? 'ta' : 'en');
  loadApp();
});
document.getElementById('stateSelect').addEventListener('change', (e) => {
  state = e.target.value;
  loadApp();
});
document.getElementById('dateInput').addEventListener('change', loadApp);
loadApp();
