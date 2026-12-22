import test from "node:test";
import assert from "node:assert/strict";
import worker from "../workers/horoscope/src/index.js";

const post=(body)=>new Request("https://example.test/api/horoscope",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});

test("AI horoscope endpoint rejects unsupported dates and invalid Rasi values",async()=>{
  const badDate=await worker.fetch(post({year:1939,month:12,day:1,rasi:0,language:"en"}),{GEMINI_API_KEY:"test"});
  assert.equal(badDate.status,400);
  const badRasi=await worker.fetch(post({year:2026,month:12,day:22,rasi:12,language:"en"}),{GEMINI_API_KEY:"test"});
  assert.equal(badRasi.status,400);
});

test("AI horoscope endpoint rejects unsupported language",async()=>{
  const response=await worker.fetch(post({year:2026,month:12,day:22,rasi:0,language:"ms"}),{GEMINI_API_KEY:"test"});
  assert.equal(response.status,400);
});

test("AI horoscope endpoint reports missing server secret without exposing credentials",async()=>{
  const response=await worker.fetch(post({year:2026,month:12,day:22,rasi:0,language:"en"}),{});
  assert.equal(response.status,503);
  const data=await response.json();
  assert.match(data.error,/not configured/i);
});
