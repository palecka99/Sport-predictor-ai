const matches=[
 {id:"DEMO001",league:"Demo League",kickoff:"Przykład · 1 grudnia, 18:00",home:"North City",away:"South United",p1:62,pX:23,p2:15,score:"1:0",scoreP:14,p12:5.8,p21:3.1,signal:72,quality:75},
 {id:"DEMO002",league:"Demo League",kickoff:"Przykład · 1 grudnia, 20:00",home:"Red Athletic",away:"Blue Town",p1:31,pX:27,p2:42,score:"1:1",scoreP:12,p12:4.2,p21:6.7,signal:81,quality:75},
 {id:"DEMO003",league:"Demo League",kickoff:"Przykład · 2 grudnia, 19:45",home:"East FC",away:"West Rovers",p1:69,pX:20,p2:11,score:"2:0",scoreP:16,p12:2.1,p21:1.4,signal:28,quality:75}
];
const pct=n=>`${n.toFixed(1)}%`;
function card(m,mode="all"){
 const meta=`<div class="match-meta"><span>${m.league}</span><span>${m.kickoff}</span></div>`;
 const teams=`<div class="teams"><div class="team">${m.home}</div><div class="vs">VS</div><div class="team">${m.away}</div></div>`;
 if(mode==="lamak"){
  return `<article class="match-card">${meta}${teams}<div class="divider"></div>
   <div class="details"><div class="detail"><span>P(1/2) · HT/FT</span><b>${pct(m.p12)}</b></div><div class="detail"><span>P(2/1) · HT/FT</span><b>${pct(m.p21)}</b></div></div>
   <div class="signal-line"><span>Wskaźnik łamaka</span><b class="signal">${m.signal}/100</b></div><div class="bar"><i style="width:${m.signal}%"></i></div>
   <div class="match-meta" style="margin:10px 0 0"><span>Jakość danych: ${m.quality}/100</span><span>Wyłącznie 1/2 i 2/1</span></div></article>`;
 }
 return `<article class="match-card">${meta}${teams}<div class="divider"></div>
  <div class="prob-row"><div class="prob"><span>Gospodarze</span><b>${m.p1}%</b></div><div class="prob"><span>Remis</span><b>${m.pX}%</b></div><div class="prob"><span>Goście</span><b>${m.p2}%</b></div></div>
  <div class="details"><div class="detail"><span>Wynik dokładny – przykład</span><b>${m.score} · ${m.scoreP}%</b></div><div class="detail"><span>Najwyższy sygnał HT/FT</span><b>${pct(Math.max(m.p12,m.p21))}</b></div></div></article>`;
}
document.getElementById("match-count").textContent=matches.length;
document.getElementById("signal-count").textContent=matches.filter(m=>m.signal>=60).length;
document.getElementById("match-cards").innerHTML=matches.map(m=>card(m)).join("");
document.getElementById("predictor-list").innerHTML=[...matches].sort((a,b)=>Math.max(b.p1,b.pX,b.p2)-Math.max(a.p1,a.pX,a.p2)).map(m=>card(m)).join("");
document.getElementById("lamak-list").innerHTML=[...matches].filter(m=>m.signal>=50).sort((a,b)=>b.signal-a.signal).map(m=>card(m,"lamak")).join("")||'<div class="empty">Brak spotkań spełniających próg sygnału.</div>';
document.querySelectorAll(".tab").forEach(btn=>btn.addEventListener("click",()=>{
 document.querySelectorAll(".tab").forEach(x=>x.classList.remove("active"));
 document.querySelectorAll(".view").forEach(x=>x.classList.remove("active"));
 btn.classList.add("active");document.getElementById(btn.dataset.tab).classList.add("active");
}));
if("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("./sw.js").catch(()=>{});
