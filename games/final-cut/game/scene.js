/* Original illustrated 2D cinema set: scenery, player-facing props, and arcade sound cues. */
(() => {
  const palettes={rival:['#201b3f','#643a6b','#ed7f74'],holiday:['#342952','#ac555f','#ffa258'],festival:['#142c48','#2e6385','#76d2bd'],family:['#242344','#6b4069','#f7ab70']};
  const windows=(x,y,n)=>Array.from({length:n},(_,i)=>`<rect x="${x+i*19}" y="${y}" width="9" height="15" fill="${i%3===1?'#a96a69':'#f5ae62'}" opacity="${.46+(i%3)*.19}"/>`).join('');
  const dots=Array.from({length:33},(_,i)=>`<circle cx="${223+i*22}" cy="225" r="4"/>`).join('');
  function world(market,phase,reach,outcome){
    const [sky,glow,horizon]=palettes[market];
    const crowd = Array.from({length:Math.min(15,Math.floor(reach/2))},(_,i)=>{const x=i<8?52+i*35:835+(i-8)*35, y=385+(i%3)*8;return `<g transform="translate(${x} ${y})" fill="${['#301b39','#80414f','#222238'][i%3]}"><circle cy="-23" r="8"/><path d="M-13 25v-26a13 13 0 0126 0v26Z"/><path d="M-4-2L4 4" fill="none" stroke="#ffa571" opacity=".42" stroke-width="2"/></g>`;}).join('');
    const spark = outcome==='won' ? [139,218,320,817,922,1037].map((x,i)=>`<path class="spark" style="--delay:${i*.11}s" d="M${x} ${80+i%3*29}m-11 0h22m-11-11v22m-8-19l16 16m0-16l-16 16"/>`).join('') : '';
    return `<svg class="cinema-art" viewBox="0 0 1152 430" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>
    <linearGradient id="sky" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="${sky}"/><stop offset="1" stop-color="${glow}"/></linearGradient><linearGradient id="stone" x2="1" y2="1"><stop stop-color="#572945"/><stop offset=".49" stop-color="#b75a59"/><stop offset="1" stop-color="#642f47"/></linearGradient><linearGradient id="glass" x2="0" y2="1"><stop stop-color="#251b35"/><stop offset="1" stop-color="#713d57"/></linearGradient><linearGradient id="beam"><stop stop-color="#fff0ad" stop-opacity=".08"/><stop offset="1" stop-color="#ffd78b" stop-opacity=".58"/></linearGradient><pattern id="brick" width="42" height="22" patternUnits="userSpaceOnUse"><path d="M0 0H42M0 11H42M18 0V11M36 11V22" stroke="#e78170" stroke-opacity=".16" fill="none"/></pattern></defs>
    <rect width="1152" height="430" fill="url(#sky)"/><circle cx="974" cy="83" r="46" fill="${horizon}" opacity=".8"/><path d="M0 165Q133 134 260 157T595 173T1152 147" stroke="${horizon}" stroke-width="9" fill="none" opacity=".23"/>
    <path fill="#34213d" d="M0 174h47v-54h30v-17h35v34h60v48h879v-58h26v-30h43v41h32v292H0Z"/><path fill="#59314c" stroke="#ad6569" stroke-width="4" d="M0 208H151L187 430H0ZM1152 199H1009L976 430h176Z"/>
    <path fill="#59314c" stroke="#e78269" stroke-width="5" d="M185 400V145h98v-30h135V87h92V63h132v24h92v28h135v30h98v255Z"/><path fill="url(#stone)" d="M199 399V151h90v-30h135V95h94V69h116v26h94v26h135v30h90v248Z"/><path fill="url(#brick)" d="M199 399V151h90v-30h135V95h94V69h116v26h94v26h135v30h90v248Z"/>
    <g fill="none" stroke="#e38a6e" opacity=".75"><path d="M216 279V157m14 117V154m13 116V154M909 269V151m13 123V154m13 125V154" stroke-width="4"/><path d="M300 135h110m332 0h110M430 108h70m152 0h70" stroke-width="3"/></g>
    ${windows(24,242,6)}${windows(1020,234,6)}
    <rect x="252" y="249" width="648" height="142" rx="6" fill="url(#glass)" stroke="#e39a73" stroke-width="2"/><path d="M319 267v124m64-124v124m64-124v124m65-124v124m128-124v124m65-124v124m64-124v124m64-124v124" stroke="#b56a68" stroke-width="3" opacity=".67"/><path d="M258 332H894" stroke="#d0756e" stroke-width="2" opacity=".56"/>
    <path class="beam b1" d="M563 193L297 0h185l107 190Z" fill="url(#beam)"/><path class="beam b2" d="M594 191L778 0h143L615 193Z" fill="url(#beam)"/>
    <rect x="201" y="157" width="750" height="80" rx="14" fill="#231a33" stroke="#f38c62" stroke-width="7"/><rect x="218" y="170" width="716" height="39" rx="6" fill="#4a2445" stroke="#f4ae70" stroke-width="2" opacity=".9"/><g class="bulbs" fill="#ffd38c">${dots}</g>
    ${spark}<path d="M0 398H1152v32H0Z" fill="#20192e"/><path d="M0 406H1152" stroke="#b86066" stroke-width="3" opacity=".75"/>
    <g fill="#1c1629"><path d="M136 430v-33q3-12 12-13l-1-8q-3-16 10-18t15 12l-1 12q15 5 17 22v26Z"/><path d="M930 430v-27q1-10 11-15l-1-10q-2-12 11-14q13 0 14 12l-1 14q13 5 16 18v22Z"/><path d="M995 430v-37q3-11 13-14l-1-12q-1-12 10-13q13 0 14 13l-2 12q12 5 14 15v36Z"/></g>${crowd}</svg>`;
  }
  let ctx;
  function cue(kind){
    try { const Audio=window.AudioContext||window.webkitAudioContext; if(!Audio)return; ctx ||= new Audio(); if(ctx.state==='suspended')void ctx.resume().catch(()=>{});
      const notes=({sign:[196,392],release:[262,330,523],pass:[165],won:[262,330,392,523],lost:[220,165,131],toggle:[440]})[kind]??[262];
      notes.forEach((hz,i)=>{const n=ctx.createOscillator(),v=ctx.createGain(),time=ctx.currentTime+i*.085;n.type=i?'triangle':'sine';n.frequency.value=hz;v.gain.setValueAtTime(.0001,time);v.gain.exponentialRampToValueAtTime(.12,time+.016);v.gain.exponentialRampToValueAtTime(.0001,time+.18);n.connect(v);v.connect(ctx.destination);n.start(time);n.stop(time+.19);});
    } catch { /* the game stays playable if audio is unavailable */ }
  }
  window.FC_STAGE={world,cue};
})();
