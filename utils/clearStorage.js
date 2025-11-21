export async function clearAllSiteStorage(page) {
  console.log("🧹 Clearing all browser + site storage...");

  try {
    const client = await page.context().newCDPSession(page);
    await client.send("Network.clearBrowserCookies");
    await client.send("Network.setCacheDisabled", { cacheDisabled: true });

    // Safely clear LocalStorage + SessionStorage
    await page.evaluate(() => {
      try { localStorage.clear(); } catch {}
      try { sessionStorage.clear(); } catch {}
    });

    // Safely clear CacheStorage
    await page.evaluate(async () => {
      try {
        if (window.caches) {
          const keys = await caches.keys();
          await Promise.all(keys.map(key => caches.delete(key)));
        }
      } catch {}
    });

    // Safely clear IndexedDB
    await page.evaluate(async () => {
      try {
        if (indexedDB && indexedDB.databases) {
          const dbs = await indexedDB.databases();
          await Promise.all(dbs.map(db => {
            if (!db?.name) return Promise.resolve();
            return new Promise((resolve) => {
              const req = indexedDB.deleteDatabase(db.name);
              req.onsuccess = resolve;
              req.onerror = resolve;
              req.onblocked = resolve;
            });
          }));
        }
      } catch {}
    });

    // Safely unregister Service Workers
    await page.evaluate(async () => {
      try {
        if (navigator.serviceWorker) {
          const regs = await navigator.serviceWorker.getRegistrations();
          await Promise.all(regs.map(r => r.unregister()));
        }
      } catch {}
    });

    console.log("🧹 Cleared ALL storage + Service Workers");
    console.log("🔄 Reloading page...");

    await page.reload({ waitUntil: "networkidle" });
    console.log("✅ Page reloaded clean.");

  } catch (err) {
    console.error("❌ Failed to clear storage:", err);
  }
}
