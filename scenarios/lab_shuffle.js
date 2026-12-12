/* Seeded, deterministic shuffle of lab quiz options (scenarios with shuffle:true).
   Shared by index.html and dashboard.html so saved answer positions mean the same thing on both. */
(function(){
(window.SCN||[]).forEach(s=>{if(!s.shuffle||s._shuffled)return;s._shuffled=1;let seed=s.n*7919;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
 s.quiz.forEach(q=>{const idx=q.o.map((_,i)=>i);for(let i=idx.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[idx[i],idx[j]]=[idx[j],idx[i]]}q.o=idx.map(i=>q.o[i]);q.a=idx.indexOf(q.a)})});
})();
