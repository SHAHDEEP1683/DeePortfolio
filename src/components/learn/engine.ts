// @ts-nocheck
/* Tiny imperative helpers shared by the learning modules (DOM lookup, cancellable sequences, quiz). */

export const $ = id => document.getElementById(id);
export const esc = s => s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
export const timers = {};
export function seq(key, steps){
  const id = timers[key] = (timers[key]||0) + 1; let t = 0;
  steps.forEach(([d,fn]) => { t += d; setTimeout(() => { if (timers[key] === id) fn(); }, t); });
}

/* ---------------- QUIZ (shared) ---------------- */
export function quiz(list, elId){
  const el=$(elId), N=list.length, ans=Array(N).fill(null); let cur=0;
  const right=()=>ans.filter((a,i)=>a===list[i].a).length;
  function draw(){
    const done=ans.filter(a=>a!==null).length;
    const dots=list.map((q,i)=>`<b data-j="${i}" class="${i===cur?'cur ':''}${ans[i]===null?'':ans[i]===q.a?'r':'w'}">${i+1}</b>`).join('');
    const top=`<div class="qz-top"><span>${done} / ${N} answered</span><div class="qz-bar"><i style="width:${done/N*100}%"></i></div><span>✓ ${right()}</span></div><div class="qz-dots">${dots}</div>`;
    if(cur===N){
      const r=right();
      el.innerHTML=`<div class="qz">${top}<div class="qz-end"><b>${r===N?'🏆':r>=N*0.7?'👍':'📚'} ${r} / ${N}</b>${r===N?'Perfect score!':r>=N*0.7?'Strong. Click a red dot to review it.':'Review the sections above, then try again.'}<div class="btns" style="justify-content:center"><button class="btn primary" data-act="retry">↺ Retry</button></div></div></div>`;
    } else {
      const q=list[cur], a=ans[cur];
      el.innerHTML=`<div class="qz">${top}<p class="qz-q">${cur+1}. ${q.q}</p><div class="qz-opts">`+
        q.o.map((o,oi)=>`<button class="opt ${a===null?'':oi===q.a?'right':oi===a?'wrong':''}" data-i="${oi}" ${a===null?'':'disabled'}><i>${'ABCD'[oi]}</i><span>${o}</span></button>`).join('')+
        `</div><div class="why">${a===null?'':(a===q.a?'✓ Correct. ':'✗ Not quite. ')+q.w}</div>`+
        `<div class="qz-nav"><button class="btn" data-act="prev" ${cur?'':'disabled'}>◀ Prev</button><button class="btn ${a===null?'':'primary'}" data-act="next">${cur===N-1?(done===N?'See score ▶':'Finish ▶'):'Next ▶'}</button></div></div>`;
    }
    el.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{ ans[cur]=+b.dataset.i; draw(); });
    el.querySelectorAll('.qz-dots b').forEach(b=>b.onclick=()=>{ cur=+b.dataset.j; draw(); });
    el.querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>{ const t=b.dataset.act;
      if(t==='prev') cur=Math.max(0,cur-1); else if(t==='next') cur=Math.min(N,cur+1); else { ans.fill(null); cur=0; } draw(); });
  }
  draw();
}


/** Cancel every pending animation sequence (call on unmount). */
export function stopAll(){ Object.keys(timers).forEach(k=>timers[k]++); }
