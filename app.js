/* SPORT PREDICTOR AI — data-connected football edition
   This release displays sourced fixtures/results only. It does NOT fabricate predictions. */
(() => {
  "use strict";
  const DATA_URL = "./data/matches.json";
  const $ = (s) => document.querySelector(s);
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, c => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  }[c]));
  const dateLabel = (v) => {
    if (!v) return "Data meczu nieznana";
    const d = new Date(v + (String(v).length === 10 ? "T12:00:00Z" : ""));
    return Number.isNaN(d.getTime()) ? v : d.toLocaleString("pl-PL", {
      dateStyle:"medium", timeStyle: v.length > 10 ? "short" : undefined
    });
  };
  const setText = (selector, value) => { const el=$(selector); if(el) el.textContent=value; };
  const get = async () => {
    const res = await fetch(DATA_URL + "?v=" + Date.now(), {cache:"no-store"});
    if (!res.ok) throw new Error("Nie udało się pobrać pliku danych ("+res.status+").");
    return res.json();
  };
  function renderMatches(data) {
    const matches = Array.isArray(data.matches) ? data.matches : [];
    const upcoming = matches.filter(m => !m.status || m.status === "scheduled");
    const finished = matches.filter(m => m.status === "finished");
    setText("#match-count", String(upcoming.length));
    setText("#signal-count", "0");
    const host = $("#match-cards");
    if (host) {
      host.innerHTML = upcoming.length ? upcoming.map(m => `
        <article class="match-card">
          <div class="match-meta">${esc(m.competition || "Rozgrywki")} · ${esc(dateLabel(m.date))}</div>
          <div class="match-teams"><strong>${esc(m.home)}</strong><span>—</span><strong>${esc(m.away)}</strong></div>
          <div class="match-note">Brak zweryfikowanej prognozy — dane statystyczne i model nie są jeszcze podłączone.</div>
        </article>`).join("") : `<p>Brak nadchodzących spotkań w aktualnym zbiorze.</p>`;
    }
    const p = $("#predictor-list");
    if (p) p.innerHTML = `<p>Moduł Predictor: oczekuje na dane historyczne i walidowany model. Nie wyświetlamy fikcyjnych prawdopodobieństw 1X2 ani dokładnych wyników.</p>`;
    const l = $("#lamak-list");
    if (l) l.innerHTML = `<p>LAMAK HUNTER: brak danych HT i zweryfikowanego modelu. Scenariusze 1/2 oraz 2/1 pozostają nieaktywne do czasu pozyskania danych połówkowych.</p>`;
    const status = $("#data-status");
    if (status) status.textContent = `Źródło: ${data.source || "OpenFootball"} · aktualizacja: ${data.updated_at || "brak metadanych"} · ${matches.length} spotkań (${upcoming.length} nadchodzących, ${finished.length} zakończonych).`;
  }
  async function init() {
    try { renderMatches(await get()); }
    catch (e) {
      setText("#match-count", "—"); setText("#signal-count", "0");
      const host=$("#match-cards");
      if(host) host.innerHTML=`<p>Nie można pobrać danych. ${esc(e.message)} Sprawdź połączenie lub uruchom aktualizację GitHub Actions.</p>`;
      const p=$("#predictor-list"); if(p) p.textContent="Prognozy wyłączone: brak danych.";
      const l=$("#lamak-list"); if(l) l.textContent="LAMAK HUNTER wyłączony: brak danych HT.";
    }
  }
  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".tab").forEach(tab => tab.addEventListener("click", () => {
      const target = tab.dataset.target || tab.dataset.view || tab.getAttribute("href");
      document.querySelectorAll(".tab").forEach(t => t.classList.toggle("active", t===tab));
      document.querySelectorAll(".view").forEach(v => {
        v.classList.toggle("active", v.id === String(target || "").replace(/^#/,""));
        v.hidden = v.id !== String(target || "").replace(/^#/,"");
      });
    }));
    init();
  });
})();