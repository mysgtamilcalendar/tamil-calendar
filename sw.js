const CACHE_NAME = "uthira-calendar-v2027-01-02-tamil-fit-install";
const APP_FILES = [
  "./",
  "./index.html",
  "./app.webmanifest",
  "./icon.svg",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-512.png",
  "./apple-touch-icon.png",
  "./privacy.html"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => Promise.allSettled(APP_FILES.map((file) => cache.add(file))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((names) => Promise.all(
        names.filter((name) => name !== CACHE_NAME)
             .map((name) => caches.delete(name))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put("./index.html", copy));
          return response;
        })
        .catch(() => caches.match("./index.html"))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      const network = fetch(request).then((response) => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      }).catch(() => cached);
      return cached || network;
    })
  );
});

/* ===== UTHIRA notifications ===== */
self.addEventListener("push", (event) => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; }
  catch (e) { data = { body: event.data ? event.data.text() : "" }; }
  const title = data.title || "🪔 UTHIRA";
  const options = {
    body: data.body || "Rewards, Daily check-in and Festival updates.",
    icon: "./icon-192.png",
    badge: "./icon-192.png",
    tag: data.tag || "uthira-push",
    renotify: false,
    data: { url: data.url || "./" }
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = new URL((event.notification.data && event.notification.data.url) || "./", self.registration.scope).href;
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const client of list) {
        if (client.url.startsWith(self.registration.scope) && "focus" in client) {
          if ("navigate" in client) client.navigate(target).catch(() => {});
          return client.focus();
        }
      }
      return clients.openWindow(target);
    })
  );
});

function uthiraDateKeyInKL(date) {
  try { return date.toLocaleDateString("en-CA", { timeZone: "Asia/Kuala_Lumpur" }); }
  catch (e) { return date.toISOString().slice(0, 10); }
}
function uthiraAddDaysKey(key, days) {
  const d = new Date(key + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

self.addEventListener("periodicsync", (event) => {
  if (event.tag !== "uthira-daily-reminders") return;
  event.waitUntil((async () => {
    let saved = null;
    try {
      const cache = await caches.open("uthira-notify-v1");
      const res = await cache.match(new URL("__uthira_notify_prefs", self.registration.scope).href);
      if (res) saved = await res.json();
    } catch (e) {}
    const prefs = (saved && saved.prefs) || {};
    if (!prefs.enabled) return;
    const ta = saved && saved.lang === "ta";
    const today = uthiraDateKeyInKL(new Date());
    const tomorrow = uthiraAddDaysKey(today, 1);
    const festivals = (saved && saved.festivals) || {};
    if (prefs.festival && festivals[tomorrow] && festivals[tomorrow].length) {
      await self.registration.showNotification(ta ? "🎊 நாளை திருநாள்" : "🎊 Festival tomorrow", {
        body: festivals[tomorrow].join(" · "), icon: "./icon-192.png", badge: "./icon-192.png",
        tag: "uthira-festival-" + tomorrow, data: { url: "./#fest" }
      });
      return;
    }
    if (prefs.festival && festivals[today] && festivals[today].length) {
      await self.registration.showNotification(ta ? "🎊 இன்று திருநாள்" : "🎊 Festival today", {
        body: festivals[today].join(" · "), icon: "./icon-192.png", badge: "./icon-192.png",
        tag: "uthira-festival-" + today, data: { url: "./#fest" }
      });
      return;
    }
    const lines = [];
    if (prefs.daily) lines.push(ta ? "தினசரி வருகை பதிவு புள்ளிகள் பெறத் தயார்." : "Daily check-in points are ready to collect.");
    if (prefs.rewards) lines.push(ta ? "Rewards-இல் Lucky Spin மற்றும் Lucky Draw பார்க்கவும்." : "Check Lucky Spin and Lucky Draw in Rewards.");
    if (lines.length) {
      await self.registration.showNotification("🎁 UTHIRA Rewards", {
        body: lines.join(" "), icon: "./icon-192.png", badge: "./icon-192.png",
        tag: "uthira-daily-rewards-" + today, data: { url: "./#rewards" }
      });
    }
  })());
});

