/**
 * UTHIRA Tamil Calendar MY SG — AI horoscope endpoint.
 * Deploy as a Cloudflare Worker; set GEMINI_API_KEY as a Worker secret
 * and GEMINI_MODEL as a non-secret variable. Optional HOROSCOPE_CACHE KV binding.
 */
const RASIS = [
  ["Mesha","மேஷம்"],["Rishaba","ரிஷபம்"],["Mithuna","மிதுனம்"],["Kataka","கடகம்"],
  ["Simha","சிம்மம்"],["Kanni","கன்னி"],["Thula","துலாம்"],["Viruchika","விருச்சிகம்"],
  ["Dhanusu","தனுசு"],["Makara","மகரம்"],["Kumbha","கும்பம்"],["Meena","மீனம்"]
];
const KEYS = ["overview","work","money","love","health","advice"];
const cors = {
  "Access-Control-Allow-Origin":"*",
  "Access-Control-Allow-Methods":"POST, OPTIONS",
  "Access-Control-Allow-Headers":"Content-Type",
  "Content-Type":"application/json; charset=utf-8",
  "Cache-Control":"no-store"
};
const reply = (data,status=200)=>new Response(JSON.stringify(data),{status,headers:cors});
const validText = (v,max=700)=>typeof v==="string" && v.trim().length>0 && v.length<=max;

export default {
 async fetch(request, env) {
  if (request.method==="OPTIONS") return new Response(null,{status:204,headers:cors});
  const url=new URL(request.url);
  if (url.pathname!=="/api/horoscope") return reply({error:"Not found"},404);
  if (request.method!=="POST") return reply({error:"Method not allowed"},405);
  if (!env.GEMINI_API_KEY) return reply({error:"AI horoscope is not configured yet"},503);
  let input;
  try { input=await request.json(); } catch { return reply({error:"Invalid JSON"},400); }
  const year=Number(input.year), month=Number(input.month), day=Number(input.day), rasi=Number(input.rasi), language=input.language;
  const date=new Date(Date.UTC(year,month-1,day));
  if (!Number.isInteger(year)||year<1940||year>2100||!Number.isInteger(month)||month<1||month>12||
      !Number.isInteger(day)||date.getUTCFullYear()!==year||date.getUTCMonth()!==month-1||date.getUTCDate()!==day||
      !Number.isInteger(rasi)||rasi<0||rasi>11||!["en","ta"].includes(language)) {
    return reply({error:"Date, Rasi or language is outside the supported range"},400);
  }
  const [en,ta]=RASIS[rasi], sign=language==="ta"?ta:en;
  const cacheKey="v1:"+[year,month,day,rasi,language].join(":");
  if (env.HOROSCOPE_CACHE) {
    const cached=await env.HOROSCOPE_CACHE.get(cacheKey,"json");
    if (cached) return reply({...cached,cached:true});
  }
  const model=env.GEMINI_MODEL||"gemini-2.5-flash";
  const prompt=`Write a fresh, thoughtful daily horoscope in ${language==="ta"?"natural contemporary Tamil":"clear natural English"}.
Date: ${year}-${String(month).padStart(2,"0")}-${String(day).padStart(2,"0")}.
Rasi: ${sign} (${en}).
Return exactly one JSON object with six string fields: overview, work, money, love, health, advice.
Each field must contain 2–3 useful sentences and be specific to this sign and date without recycling generic stock phrases. Keep the six fields distinct.
This is general cultural/entertainment reflection, not a verified astrological forecast. Do not invent planetary positions, transits, tithi, nakshatra or chart facts. Do not give medical, legal or investment instructions, guaranteed outcomes, fear-based predictions or certainty about events. Do not mention that you are an AI. Output JSON only.`;
  let upstream;
  try {
    upstream=await fetch("https://generativelanguage.googleapis.com/v1beta/models/"+encodeURIComponent(model)+":generateContent?key="+encodeURIComponent(env.GEMINI_API_KEY),{
      method:"POST",headers:{"Content-Type":"application/json"},
      body:JSON.stringify({contents:[{parts:[{text:prompt}]}],generationConfig:{responseMimeType:"application/json",temperature:0.9}})
    });
  } catch { return reply({error:"AI provider is temporarily unreachable"},502); }
  if (!upstream.ok) return reply({error:"AI provider request failed",providerStatus:upstream.status},502);
  let payload;
  try { payload=await upstream.json(); } catch { return reply({error:"AI provider returned invalid data"},502); }
  const raw=payload?.candidates?.[0]?.content?.parts?.map(p=>p.text||"").join("").trim();
  let reading;
  try { reading=JSON.parse(raw); } catch { return reply({error:"AI response was not valid JSON"},502); }
  if (!reading||!KEYS.every(k=>validText(reading[k]))) return reply({error:"AI response did not contain all six valid sections"},502);
  const result={date:`${year}-${String(month).padStart(2,"0")}-${String(day).padStart(2,"0")}`,rasi:en,language,reading,source:"AI-assisted general guidance",cached:false};
  if (env.HOROSCOPE_CACHE) await env.HOROSCOPE_CACHE.put(cacheKey,JSON.stringify(result),{expirationTtl:60*60*24*30});
  return reply(result);
 }
};
