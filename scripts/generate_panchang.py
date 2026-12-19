#!/usr/bin/env python3
"""Swiss Ephemeris Panchangam data generator; AGPL-3.0."""
import argparse, json, math
from datetime import date, datetime, time, timedelta, timezone
from pathlib import Path
from zoneinfo import ZoneInfo
import swisseph as swe

ROOT=Path(__file__).resolve().parents[1]
DATA=ROOT/"data"
ARCHIVE=ROOT/"archive"
swe.set_sid_mode(swe.SIDM_LAHIRI, 0, 0)
FLAGS=swe.FLG_MOSEPH|swe.FLG_SIDEREAL
LOCS={
"johor":("Johor Bahru",1.4927,103.7414,"Asia/Kuala_Lumpur"),
"kedah":("Alor Setar",6.1188,100.3685,"Asia/Kuala_Lumpur"),
"kelantan":("Kota Bharu",6.1254,102.2386,"Asia/Kuala_Lumpur"),
"kl":("Kuala Lumpur",3.139,101.6869,"Asia/Kuala_Lumpur"),
"labuan":("Labuan",5.2831,115.2308,"Asia/Kuching"),
"melaka":("Melaka",2.1896,102.2501,"Asia/Kuala_Lumpur"),
"negeri":("Seremban",2.7297,101.9381,"Asia/Kuala_Lumpur"),
"pahang":("Kuantan",3.8077,103.326,"Asia/Kuala_Lumpur"),
"penang":("George Town",5.4141,100.3288,"Asia/Kuala_Lumpur"),
"perak":("Ipoh",4.5975,101.0901,"Asia/Kuala_Lumpur"),
"perlis":("Kangar",6.4414,100.1986,"Asia/Kuala_Lumpur"),
"putrajaya":("Putrajaya",2.9264,101.6964,"Asia/Kuala_Lumpur"),
"sabah":("Kota Kinabalu",5.9804,116.0735,"Asia/Kuching"),
"sarawak":("Kuching",1.5533,110.359,"Asia/Kuching"),
"selangor":("Shah Alam",3.0738,101.5183,"Asia/Kuala_Lumpur"),
"singapore":("Singapore",1.3521,103.8198,"Asia/Singapore"),
"terengganu":("Kuala Terengganu",5.329,103.1375,"Asia/Kuala_Lumpur")}
TITHI=["Shukla Pratipada","Shukla Dvitiya","Shukla Tritiya","Shukla Chaturthi","Shukla Panchami","Shukla Shashthi","Shukla Saptami","Shukla Ashtami","Shukla Navami","Shukla Dashami","Shukla Ekadashi","Shukla Dwadashi","Shukla Trayodashi","Shukla Chaturdashi","Purnima","Krishna Pratipada","Krishna Dvitiya","Krishna Tritiya","Krishna Chaturthi","Krishna Panchami","Krishna Shashthi","Krishna Saptami","Krishna Ashtami","Krishna Navami","Krishna Dashami","Krishna Ekadashi","Krishna Dwadashi","Krishna Trayodashi","Krishna Chaturdashi","Amavasya"]
NAK=["Ashwini","Bharani","Krittika","Rohini","Mrigashira","Ardra","Punarvasu","Pushya","Ashlesha","Magha","Purva Phalguni","Uttara Phalguni","Hasta","Chitra","Swati","Vishakha","Anuradha","Jyeshtha","Mula","Purva Ashadha","Uttara Ashadha","Shravana","Dhanishtha","Shatabhisha","Purva Bhadrapada","Uttara Bhadrapada","Revati"]
YOGA=["Vishkambha","Priti","Ayushman","Saubhagya","Shobhana","Atiganda","Sukarma","Dhriti","Shula","Ganda","Vriddhi","Dhruva","Vyaghata","Harshana","Vajra","Siddhi","Vyatipata","Variyana","Parigha","Shiva","Siddha","Sadhya","Shubha","Shukla","Brahma","Indra","Vaidhriti"]
KAR=["Bava","Balava","Kaulava","Taitila","Gara","Vanija","Vishti"]
WD=["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"]
RAHU=[8,2,7,5,6,4,3]; YAMA=[4,3,2,1,7,6,5]; GUL=[6,5,4,3,2,1,7]

def jul(dt):
 u=dt.astimezone(timezone.utc)
 return swe.julday(u.year,u.month,u.day,u.hour+u.minute/60+u.second/3600)
def long(j):
 return swe.calc_ut(j,swe.SUN,FLAGS)[0][0]%360,swe.calc_ut(j,swe.MOON,FLAGS)[0][0]%360
def angles(j):
 s,m=long(j); return (m-s)%360,m,(m+s)%360
def boundary(j,step,fn):
 x=fn(j); ix=math.floor(x/step); lo0=ix*step; hi0=(ix+1)*step
 def un(jj): return x+((fn(jj)-x+180)%360)-180
 def root(lo,hi,target):
  fl=un(lo)-target
  for _ in range(45):
   mid=(lo+hi)/2; fm=un(mid)-target
   if fl*fm<=0: hi=mid
   else: lo=mid; fl=fm
  return (lo+hi)/2
 lo=j-2
 while un(lo)>lo0: lo-=1
 hi=j+2
 while un(hi)<hi0: hi+=1
 return root(lo,j,lo0),root(j,hi,hi0)
def iso(j,tz):
 y,m,d,h=swe.revjul(j); hh=int(h); mm=int((h-hh)*60); ss=round((((h-hh)*60)-mm)*60)
 return (datetime(y,m,d,tzinfo=timezone.utc)+timedelta(hours=hh,minutes=mm,seconds=ss)).astimezone(tz).isoformat(timespec="seconds")
def event(day,lat,lon,tz,body,rise):
 start=jul(datetime.combine(day,time.min,tzinfo=tz))
 try:
  r=swe.rise_trans(start,body,swe.CALC_RISE if rise else swe.CALC_SET,(lon,lat,0),0,15,swe.FLG_MOSEPH)
  return iso(r[1][0],tz) if r[0]>=0 else None
 except Exception: return None
def segment(a,b,part):
 if not a or not b:return None
 x=datetime.fromisoformat(a); y=datetime.fromisoformat(b); step=(y-x)/8; st=x+step*(part-1)
 return {"start":st.isoformat(timespec="seconds"),"end":(st+step).isoformat(timespec="seconds")}
def daydata(day,key,loc):
 name,lat,lon,tzn=loc; tz=ZoneInfo(tzn); j=jul(datetime.combine(day,time(12),tzinfo=tz))
 el,mo,sm=angles(j); ti=int(el//12); ni=int(mo//(360/27)); yi=int(sm//(360/27)); half=int(el//6)+1
 kar=("Kimstughna" if half==1 else "Shakuni" if half==58 else "Chatushpada" if half==59 else "Naga" if half==60 else KAR[(half-2)%7])
 ts,te=boundary(j,12,lambda x:angles(x)[0]); ns,ne=boundary(j,360/27,lambda x:angles(x)[1]); ys,ye=boundary(j,360/27,lambda x:angles(x)[2])
 sr=event(day,lat,lon,tz,swe.SUN,True); ss=event(day,lat,lon,tz,swe.SUN,False); mr=event(day,lat,lon,tz,swe.MOON,True); ms=event(day,lat,lon,tz,swe.MOON,False)
 wd=day.weekday(); sunrise=datetime.fromisoformat(sr) if sr else None
 brahma={"start":(sunrise-timedelta(minutes=96)).isoformat(timespec="seconds"),"end":(sunrise-timedelta(minutes=48)).isoformat(timespec="seconds")} if sunrise else None
 return {"date":day.isoformat(),"location":{"name":name,"lat":lat,"lon":lon,"tz":tzn},"sunrise":sr,"sunset":ss,"moonrise":mr,"moonset":ms,"vara":WD[wd],"vara_en":WD[wd],"paksha":"Shukla" if ti<15 else "Krishna","tithi":[{"name":TITHI[ti],"number":ti+1,"start":iso(ts,tz),"end":iso(te,tz)}],"nakshatra":[{"name":NAK[ni],"number":ni+1,"start":iso(ns,tz),"end":iso(ne,tz)}],"yoga":[{"name":YOGA[yi],"number":yi+1,"start":iso(ys,tz),"end":iso(ye,tz)}],"karana":[{"name":kar,"number":half}],"muhurta":{"rahu_kalam":segment(sr,ss,RAHU[wd]),"yamaganda":segment(sr,ss,YAMA[wd]),"gulika_kalam":segment(sr,ss,GUL[wd]),"brahma_muhurta":brahma},"calculation":{"engine":"Swiss Ephemeris Moshier","ayanamsa":"Lahiri","timezone":tzn,"status":"computed_unreviewed","note":"Astronomical calculation; local Tamil observance conventions require independent review."}}
def archive_expired_year(old, key, year, archive_root=ARCHIVE):
 """Move year Y-87 from active records into its persistent archive file."""
 archive_year=year-87
 prefix=f"{archive_year}-"
 archive_dates={k:v for k,v in old.items() if k.startswith(prefix)}
 if not archive_dates:
  return 0
 archive_dir=Path(archive_root)/str(archive_year)
 archive_dir.mkdir(parents=True,exist_ok=True)
 archive_path=archive_dir/f"panchang_{key}.json"
 try:
  archived=json.loads(archive_path.read_text(encoding="utf-8")) if archive_path.exists() else {}
 except json.JSONDecodeError:
  archived={}
 archived.update(archive_dates)
 archive_path.write_text(json.dumps(archived,ensure_ascii=False,separators=(",",":"))+"\\n",encoding="utf-8")
 for k in archive_dates:
  old.pop(k,None)
 return len(archive_dates)

def main():
 p=argparse.ArgumentParser(); p.add_argument("--year",type=int,required=True); y=p.parse_args().year
 if not 1900<=y<=2100: raise SystemExit("Year must be between 1900 and 2100")
 DATA.mkdir(exist_ok=True)
 for key,loc in LOCS.items():
  path=DATA/f"panchang_{key}.json"
  try: old=json.loads(path.read_text(encoding="utf-8")) if path.exists() else {}
  except json.JSONDecodeError: old={}
  d=date(y,1,1)
  while d.year==y:
   old[d.isoformat()]=daydata(d,key,loc); d+=timedelta(days=1)
  archived_count=archive_expired_year(old,key,y)
  if archived_count:
   print(f"{key}: archived {archived_count} days from {y-87}")
  path.write_text(json.dumps(old,ensure_ascii=False,separators=(",",":"))+"\\n",encoding="utf-8")
  print(f"{key}: generated {y}")
 print(f"Generated {y} for {len(LOCS)} locations.")
if __name__=="__main__": main()
