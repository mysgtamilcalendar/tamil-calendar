let lang = 'en';
let state = 'kl';
const STATES = [
  ['perlis','Perlis','பெர்லிஸ்'],
  ['kedah','Kedah','கெடா'],
  ['penang','Penang','பினாங்கு'],
  ['perak','Perak','பேராக்'],
  ['selangor','Selangor','சிலாங்கூர்'],
  ['kl','Kuala Lumpur','கோலாலம்பூர்'],
  ['putrajaya','Putrajaya','புத்ராஜெயா'],
  ['negeri','Negeri Sembilan','நெகிரி செம்பிலான்'],
  ['melaka','Melaka','மலாக்கா'],
  ['johor','Johor','ஜோகூர்'],
  ['pahang','Pahang','பகாங்'],
  ['terengganu','Terengganu','தெரெங்கானு'],
  ['kelantan','Kelantan','கிளாந்தான்'],
  ['labuan','Labuan','லாபுவான்'],
  ['sabah','Sabah','சபா'],
  ['sarawak','Sarawak','சரவாக்'],
  ['singapore','Singapore','சிங்கப்பூர்']
];
const LANG = {
  en: {title:'Tamil Calendar', select:'Select State', date:'Date', sunrise:'Sunrise', sunset:'Sunset', moonrise:'Moonrise', moonset:'Moonset', kalam:'Kalam Times', rahu:'Rahu Kalam', yamagandam:'Yamagandam', gulika:'Gulika Kalam', abhijit:'Abhijit', brahma:'Brahma Muhurta', dur:'Durmuhurta', details:'Panchang Details', tithi:'Tithi', nakshatra:'Nakshatra', yoga:'Yoga', karana:'Karana', paksha:'Paksha', sam:'Samvatsara', ayana:'Ayana', note:'Dec 2026 only for test. Full year coming next.'},
  ta: {title:'தமிழ் நாட்காட்டி', select:'மாநிலத்தை தேர்ந்தெடுக்கவும்', date:'தேதி', sunrise:'சூரிய உதயம்', sunset:'சூரிய அஸ்தமனம்', moonrise:'சந்திர உதயம்', moonset:'சந்திர அஸ்தமனம்', kalam:'காலம்', rahu:'ராகு காலம்', yamagandam:'எமகண்டம்', gulika:'குளிகை காலம்', abhijit:'அபிஜித்', brahma:'பிரம்ம முகூர்த்தம்', dur:'துர்முகூர்த்தம்', details:'பஞ்சாங்க விவரங்கள்', tithi:'திதி', nakshatra:'நட்சத்திரம்', yoga:'யோகம்', karana:'கரணம்', paksha:'பக்ஷம்', sam:'சம்வத்சரம்', ayana:'அயனம்', note:'டிசம்பர் 2026 மட்டும் சோதனைக்கு. முழு வருடம் அடுத்து வரும்.'}
};
function fmt(iso){ if(!iso) return '-'; return new Date(iso).toLocaleTimeString('en-MY',{hour:'2-digit',minute:'2-digit'}); }
function fmtR(o){ if(!o) return '-'; return fmt(o.start)+' - '+fmt(o.end); }
function first(arr){ return arr && arr[0] ? arr[0].name : '-'; }
function buildStates(){
  let sel = document.getElementById('stateSelect');
  sel.innerHTML = '';
  STATES.forEach(s=>{
    let o = document.createElement('option');
    o.value = s[0]; o.textContent = lang==='en' ? s[1] : s[2];
    if(s[0]===state) o.selected = true;
    sel.appendChild(o);
  });
}
async function loadApp(){
  let L = LANG[lang];
  document.getElementById('title').textContent = L.title;
  document.getElementById('selectLabel').textContent = L.select;
  document.getElementById('dateLabel').textContent = L.date;
  document.getElementById('l_sunrise').textContent = L.sunrise;
  document.getElementById('l_sunset').textContent = L.sunset;
  document.getElementById('l_moonrise').textContent = L.moonrise;
  document.getElementById('l_moonset').textContent = L.moonset;
  document.getElementById('h_kalam').textContent = L.kalam;
  document.getElementById('l_rahu').textContent = L.rahu;
  document.getElementById('l_yamagandam').textContent = L.yamagandam;
  document.getElementById('l_gulika').textContent = L.gulika;
  document.getElementById('l_abhijit').textContent = L.abhijit;
  document.getElementById('l_brahma').textContent = L.brahma;
  document.getElementById('l_durmuhurta').textContent = L.dur;
  document.getElementById('h_details').textContent = L.details;
  document.getElementById('l_tithi').textContent = L.tithi;
  document.getElementById('l_nakshatra').textContent = L.nakshatra;
  document.getElementById('l_yoga').textContent = L.yoga;
  document.getElementById('l_karana').textContent = L.karana;
  document.getElementById('l_paksha').textContent = L.paksha;
  document.getElementById('l_samvatsara').textContent = L.sam;
  document.getElementById('l_ayana').textContent = L.ayana;
  document.getElementById('note').textContent = L.note;
  buildStates();
  let dateVal = document.getElementById('dateInput').value;
  try{
    let res = await fetch(`data/panchang_${state}.json`);
    if(!res.ok) throw new Error('Active data unavailable');
    let pData = await res.json();
    let day = pData[dateVal];
    // Historical years are stored separately under archive/<year>/.
    if(!day){
      const archivedRes = await fetch(`archive/${dateVal.slice(0,4)}/panchang_${state}.json`);
      if(archivedRes.ok){
        const archivedData = await archivedRes.json();
        day = archivedData[dateVal];
      }
    }
    if(!day){ document.getElementById('dateText').textContent = 'No data'; return; }
    document.getElementById('dateText').textContent = dateVal + ' • ' + (day.vara_en || '') + ' • ' + (day.vara || '');
    document.getElementById('v_tithi_big').textContent = first(day.tithi);
    document.getElementById('v_nakshatra_big').textContent = first(day.nakshatra);
    document.getElementById('v_masa').textContent = (day.masa_amanta||'') + ' • ' + (day.paksha||'');
    document.getElementById('v_tithi').textContent = first(day.tithi);
    document.getElementById('v_nakshatra').textContent = first(day.nakshatra);
    document.getElementById('v_yoga').textContent = first(day.yoga);
    document.getElementById('v_karana').textContent = first(day.karana);
    document.getElementById('v_paksha').textContent = day.paksha || '-';
    document.getElementById('v_samvatsara').textContent = day.samvatsara || '-';
    document.getElementById('v_ayana').textContent = day.ayana || '-';
    document.getElementById('v_ritu').textContent = day.ritu || '-';
    document.getElementById('v_sunrise').textContent = fmt(day.sunrise);
    document.getElementById('v_sunset').textContent = fmt(day.sunset);
    document.getElementById('v_moonrise').textContent = fmt(day.moonrise);
    document.getElementById('v_moonset').textContent = fmt(day.moonset);
    document.getElementById('v_rahu').textContent = fmtR(day.muhurta?.rahu_kalam);
    document.getElementById('v_yamagandam').textContent = fmtR(day.muhurta?.yamaganda);
    document.getElementById('v_gulika').textContent = fmtR(day.muhurta?.gulika_kalam);
    document.getElementById('v_abhijit').textContent = fmtR(day.muhurta?.abhijit);
    document.getElementById('v_brahma').textContent = fmtR(day.muhurta?.brahma_muhurta);
    document.getElementById('v_durmuhurta').textContent = day.muhurta?.durmuhurta ? fmtR(day.muhurta.durmuhurta[0]) : '-';
  }catch(e){ document.getElementById('dateText').textContent = 'Error loading data'; }
}
document.getElementById('langBtn').addEventListener('click', ()=>{ lang = lang==='en' ? 'ta' : 'en'; loadApp(); });
document.getElementById('stateSelect').addEventListener('change', e=>{ state = e.target.value; loadApp(); });
document.getElementById('dateInput').addEventListener('change', loadApp);
loadApp();
