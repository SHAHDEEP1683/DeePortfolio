// @ts-nocheck
/* Interactive module. Generated from spring-boot-learn.html; the markup is static and init() wires up the animations. */
import { $, esc, seq, quiz, timers } from '../engine';

export const html = `<nav class="subnav"><div><a href="#s-what">1 · Basics</a><a href="#s-vs">2 · Without vs With</a><a href="#s-int">3 · Internals</a><a href="#s-prop">4 · Propagation</a><a href="#s-iso">5 · Isolation</a><a href="#s-rb">6 · Rollback rules</a><a href="#s-pit">7 · Traps</a><a href="#s-quiz">8 · Quiz</a></div></nav><div class="lm-main">
  <section id="s-what">
    <h2><span>01 · Basics</span>What is a transaction?</h2>
    <p class="lead">A group of DB operations that <b>all succeed together</b> or <b>all fail together</b>. It is defined by four rules, known as ACID:</p>
    <div class="grid4">
      <div class="acid"><b>A</b>Atomicity<br><small>All or nothing</small><div class="viz va"><span class="dot"></span><span class="dot"></span></div></div>
      <div class="acid"><b>C</b>Consistency<br><small>Rules hold before and after (total money unchanged)</small><div class="viz vc"><span class="dot"></span><span class="dot"></span></div></div>
      <div class="acid"><b>I</b>Isolation<br><small>Parallel transactions can't see each other's half-done work</small><div class="viz vi"><span class="dot"></span><span class="dot"></span></div></div>
      <div class="acid"><b>D</b>Durability<br><small>Once committed, data survives a crash</small><div class="viz vd"><span class="dot"></span></div></div>
    </div>
  </section>

  <section id="s-vs">
    <h2><span>02 · See the difference</span>Without vs with @Transactional</h2>
    <p class="lead">Transfer ₹500 from A to B. It takes two SQL updates. What if the app crashes between them?</p>
    <div class="btns">
      <button class="btn primary" id="vsOk">▶ Transfer ₹500</button>
      <button class="btn" id="vsCrash">⚡ Transfer + crash after debit</button>
    </div>
    <div class="grid2">
      <div class="panel" id="pNo"><h3>❌ Without @Transactional</h3>
        <div class="bank"><div class="acct" data-a>A<b>₹1000</b><span class="tag"></span></div><span class="bolt">⚡</span><span class="coin">₹500</span><div class="acct" data-b>B<b>₹1000</b><span class="tag"></span></div></div>
        <div class="total">Total: ₹2000</div><div class="plog">Each UPDATE auto-commits on its own.</div></div>
      <div class="panel" id="pYes"><h3>✅ With @Transactional</h3>
        <div class="bank"><div class="acct" data-a>A<b>₹1000</b><span class="tag"></span></div><span class="bolt">⚡</span><span class="coin">₹500</span><div class="acct" data-b>B<b>₹1000</b><span class="tag"></span></div></div>
        <div class="total">Total: ₹2000</div><div class="plog">Both UPDATEs wait, then commit or roll back together.</div></div>
    </div>
<pre><span class="a">@Transactional</span>
<span class="k">public void</span> transfer(Long from, Long to, BigDecimal amt) {
  accountRepo.debit(from, amt);    <span class="c">// UPDATE account SET balance = balance - 500 WHERE id = A</span>
  accountRepo.credit(to, amt);     <span class="c">// 💥 crash here → debit is undone too</span>
}</pre>
  </section>

  <section id="s-int">
    <h2><span>03 · Under the hood</span>What Spring does internally</h2>
    <p class="lead">Step through a single call. Watch which component is active and which line of the proxy's logic runs.</p>
    <div class="actors" id="actors"></div>
    <div class="btns">
      <button class="btn" id="iPrev">◀ Prev</button>
      <button class="btn primary" id="iNext">Next ▶</button>
      <button class="btn" id="iPlay">⏵ Auto-play</button>
      <label class="tg"><input type="checkbox" id="iFail"> Method throws RuntimeException</label>
    </div>
    <div class="int-wrap">
      <div class="stepcard"><h4 id="iTitle"></h4><div id="iDesc" style="font-size:.88rem"></div>
        <div class="state"><div id="iCon">Connection: —</div><div id="iTl">ThreadLocal: empty</div></div>
        <div class="dots" id="iDots"></div></div>
      <pre class="codepane" id="iCode" style="margin:0"></pre>
    </div>
  </section>

  <section id="s-prop">
    <h2><span>04 · Propagation</span>What happens when one @Transactional method calls another?</h2>
    <p class="lead">Here <code>outer()</code> calls <code>inner()</code> on <b>another bean</b>. Pick the inner method's propagation, set the switches and press Run. In this demo, the outer method catches any exception the inner one throws.</p>
    <div class="btns" id="pgProps"></div>
    <div class="btns">
      <label class="tg"><input type="checkbox" id="pgOuter" checked> outer() is @Transactional</label>
      <label class="tg"><input type="checkbox" id="pgIF"> inner() throws</label>
      <label class="tg"><input type="checkbox" id="pgOF"> outer() throws after inner returns</label>
      <button class="btn primary" id="pgRun">▶ Run</button>
    </div>
    <div class="pg-stage" id="pgStage"></div>
    <div class="legend"><span><i style="background:var(--tx1)"></i>TX #1</span><span><i style="background:var(--tx2)"></i>separate TX #2</span><span><i style="border:1.5px dashed #9a948a"></i>no transaction</span><span><i style="background:var(--acc)"></i>committed</span><span><i style="background:var(--bad)"></i>rolled back</span><span><i style="background:var(--warn)"></i>saved without a TX</span></div>
    <div class="pg-msg" id="pgMsg">Press ▶ Run.</div>
    <table class="ref" id="pgRef"><thead><tr><th>Propagation</th><th>A TX already exists</th><th>No TX exists</th><th>Typical use</th></tr></thead><tbody></tbody></table>
  </section>

  <section id="s-iso">
    <h2><span>05 · Isolation</span>What can T1 see while T2 is working?</h2>
    <p class="lead">Two transactions run at the same time. Pick a problem and an isolation level, then press Play.</p>
    <div class="btns" id="isoAn"></div>
    <div class="btns" id="isoLv"></div>
    <div class="btns"><button class="btn primary" id="isoPlay">▶ Play timeline</button></div>
    <div id="isoDef" class="lead" style="margin:0"></div>
    <div class="iso-wrap">
      <div><div class="tl" id="isoTl"></div><div class="verdict" id="isoVerdict"></div></div>
      <div class="dbbox" id="isoDb"></div>
    </div>
    <table class="ref mx" id="isoMx"></table>
<pre><span class="a">@Transactional</span>(isolation = Isolation.<span class="k">REPEATABLE_READ</span>)
<span class="k">public</span> Report monthlyReport() { ... }   <span class="c">// reads stay stable for the whole TX</span></pre>
    <div class="note"><b>Isolation.DEFAULT</b> uses the database's own default: <b>READ_COMMITTED</b> on PostgreSQL, Oracle and SQL Server, and <b>REPEATABLE_READ</b> on MySQL InnoDB. The table shows the SQL-standard minimum; MySQL and PostgreSQL also block most phantoms at REPEATABLE_READ by using MVCC snapshots.<br>
    <b>Rule of thumb:</b> a higher level means more locks or aborts and less concurrency. Most apps use READ_COMMITTED plus optimistic locking (<code>@Version</code>) to stop lost updates.</div>
  </section>

  <section id="s-rb">
    <h2><span>06 · Rollback rules and attributes</span>When does Spring actually roll back?</h2>
    <p class="lead">Pick what happens inside the method. The proxy decides between COMMIT and ROLLBACK.</p>
    <div class="btns" id="rrOpts"></div>
    <div class="rr-flow">
      <div class="rr-node" id="rrM">Your method<b id="rrMx">—</b></div><span class="arr">→</span>
      <div class="rr-node" id="rrP">Proxy<b>rollbackOn(ex)?</b></div><span class="arr">→</span>
      <div class="rr-node" id="rrR">Result<b id="rrRx">—</b></div>
    </div>
    <pre id="rrCode" style="margin-top:0"></pre>
    <div class="pg-msg" id="rrWhy"></div>
    <h3 style="font-size:.95rem;margin:18px 0 8px">Other attributes you should know</h3>
    <div class="grid4">
      <div class="attr"><code>readOnly = true</code><br>Hint for optimization. Hibernate skips dirty checking and flush, and the call can be routed to a read replica.</div>
      <div class="attr"><code>timeout = 5</code><br>Seconds. If the TX runs longer, it is rolled back with TransactionTimedOutException.</div>
      <div class="attr"><code>transactionManager = "ordersTm"</code><br>Picks the transaction manager when the app has more than one DataSource.</div>
      <div class="attr"><code>TransactionTemplate</code><br>Programmatic TX, used when you need a TX boundary inside a method.</div>
    </div>
<pre><span class="c">// programmatic: no proxy, so the self-invocation trap doesn't apply</span>
txTemplate.executeWithoutResult(status -> {
  orderRepo.save(order);
  <span class="k">if</span> (!stockOk) status.setRollbackOnly();
});</pre>
  </section>

  <section id="s-pit">
    <h2><span>07 · Traps</span>Why is my @Transactional not working?</h2>
    <p class="lead">The #1 trap is <b>self-invocation</b>. Compare the two calls below.</p>
    <div class="btns">
      <button class="btn primary" id="siExt">▶ auditService.save() from another bean</button>
      <button class="btn" id="siSelf">▶ this.save() inside the same class</button>
    </div>
    <div class="si">
      <div class="n" id="siC">Caller<span class="m">orderController</span></div>
      <div class="n" id="siP">Proxy (CGLIB)<span class="m" id="siPm">TX logic lives here</span></div>
      <div class="n" id="siT">Target object<span class="m" id="siT1">placeOrder()</span><span class="m" id="siT2">@Transactional(REQUIRES_NEW)<br>save()</span></div>
    </div>
    <div class="si-msg" id="siMsg">Press a button to compare.</div>
    <div class="grid2" style="margin-top:14px">
      <div class="pit"><h4>1. Self-invocation</h4><span class="bad">✗ <code>this.save()</code> skips the proxy</span><br><span class="fix">✓ Move it to another bean, or use TransactionTemplate</span></div>
      <div class="pit"><h4>2. private / final / static methods</h4><span class="bad">✗ The CGLIB proxy can't override them, so the annotation is silently ignored</span><br><span class="fix">✓ Make the method public (non-final)</span></div>
      <div class="pit"><h4>3. Swallowed exception</h4><span class="bad">✗ <code>catch (Exception e) { log(e); }</code> means the TX commits</span><br><span class="fix">✓ Rethrow, or call <code>setRollbackOnly()</code></span></div>
      <div class="pit"><h4>4. Checked exception</h4><span class="bad">✗ <code>throws IOException</code> commits by default</span><br><span class="fix">✓ <code>rollbackFor = Exception.class</code></span></div>
      <div class="pit"><h4>5. Not a Spring bean</h4><span class="bad">✗ <code>new OrderService()</code> has no proxy, so there is no TX</span><br><span class="fix">✓ Inject it with Spring</span></div>
      <div class="pit"><h4>6. New thread / @Async</h4><span class="bad">✗ The TX is bound to a ThreadLocal, so another thread runs outside it</span><br><span class="fix">✓ Give the async method its own @Transactional</span></div>
      <div class="pit"><h4>7. Slow work inside the TX</h4><span class="bad">✗ An HTTP call or email send holds the DB connection and locks</span><br><span class="fix">✓ Keep transactions short, and use <code>@TransactionalEventListener(AFTER_COMMIT)</code></span></div>
      <div class="pit"><h4>8. UnexpectedRollbackException</h4><span class="bad">✗ Inner REQUIRED failed, outer caught it, and the commit still fails</span><br><span class="fix">✓ Use REQUIRES_NEW or NESTED for the inner call, or let the exception propagate</span></div>
    </div>
  </section>

  <section id="s-quiz">
    <h2><span>08 · Test yourself</span>Advanced MCQ</h2>
    <div id="quiz"></div><div class="score" id="score"></div>
    <div class="btns"><button class="btn" id="qReset">↺ Retry quiz</button></div>
  </section>
</div>`;

export function init(){
  /* --- 02 Without vs With --- */
  function bank(p){ const r=$(p); return {a:r.querySelector('[data-a]'),b:r.querySelector('[data-b]'),coin:r.querySelector('.coin'),bolt:r.querySelector('.bolt'),total:r.querySelector('.total'),log:r.querySelector('.plog')}; }
  const N=bank('pNo'), Y=bank('pYes');
  const setBal=(el,v)=>el.querySelector('b').textContent='₹'+v;
  const tag=(el,t)=>el.querySelector('.tag').textContent=t;
  function resetBank(x){ [x.a,x.b].forEach(e=>{e.className='acct';tag(e,'')}); setBal(x.a,1000); setBal(x.b,1000); x.coin.className='coin'; x.bolt.className='bolt'; x.total.className='total'; x.total.textContent='Total: ₹2000'; }
  function runVs(crash){
    resetBank(N); resetBank(Y);
    N.log.textContent='UPDATE A … (auto-commit)'; Y.log.textContent='BEGIN → UPDATE A … (not committed yet)';
    const s=[
      [200,()=>{ setBal(N.a,500); N.a.classList.add('flash'); tag(N.a,'saved to DB ✓'); N.coin.classList.add('show');
                 setBal(Y.a,500); Y.a.classList.add('pending'); tag(Y.a,'uncommitted…'); Y.coin.classList.add('show'); }],
    ];
    if(crash){
      s.push([1000,()=>{ [N,Y].forEach(x=>{x.bolt.classList.add('on'); x.coin.classList.add('drop');});
                         N.log.textContent='💥 Exception before the credit!'; Y.log.textContent='💥 Exception → proxy catches it…'; }]);
      s.push([900,()=>{ N.total.textContent='Total: ₹1500 ✗ ₹500 vanished'; N.total.classList.add('bad'); N.log.textContent='The debit was already committed and nothing can undo it. The data is now inconsistent.';
                        Y.a.classList.remove('pending'); Y.a.classList.add('good'); setBal(Y.a,1000); tag(Y.a,'rolled back ↺');
                        Y.total.textContent='Total: ₹2000 ✓ consistent'; Y.total.classList.add('ok'); Y.log.textContent='ROLLBACK: the debit is undone as if it never happened.'; }]);
    } else {
      s.push([1000,()=>{ N.coin.classList.add('fly'); Y.coin.classList.add('fly'); }]);
      s.push([900,()=>{ [N,Y].forEach(x=>{x.coin.classList.remove('show'); setBal(x.b,1500); x.b.classList.add('flash');});
                        tag(N.b,'saved ✓'); tag(Y.b,'uncommitted…'); Y.b.classList.add('pending'); }]);
      s.push([800,()=>{ N.total.textContent='Total: ₹2000 (it worked only because nothing failed)'; N.total.classList.add('ok');
                        [Y.a,Y.b].forEach(e=>{e.classList.remove('pending','flash');e.classList.add('good');tag(e,'committed ✓')});
                        Y.total.textContent='Total: ₹2000 ✓ COMMIT'; Y.total.classList.add('ok'); Y.log.textContent='COMMIT: both changes became visible together.'; }]);
    }
    seq('vs', s);
  }
  $('vsOk').onclick=()=>runVs(false); $('vsCrash').onclick=()=>runVs(true);

  /* --- 03 Internals stepper --- */
  const actors=['Caller','Proxy (CGLIB)','TransactionInterceptor','PlatformTransactionManager','Your method'];
  $('actors').innerHTML=actors.map(a=>`<div class="actor">${a}</div>`).join('');
  const code=[
    '// What the proxy does for you (simplified)',
    'TransactionAttribute attr = source.getAttribute(method);',
    'TransactionStatus tx = tm.getTransaction(attr);',
    '   // ↳ con = dataSource.getConnection(); con.setAutoCommit(false);',
    '   // ↳ TransactionSynchronizationManager.bind(dataSource, con);',
    'try {',
    '  Object result = invocation.proceed();      // ← YOUR code runs',
    '  tm.commit(tx);                             // → con.commit()',
    '  return result;',
    '} catch (Throwable ex) {',
    '  if (attr.rollbackOn(ex)) tm.rollback(tx);  // → con.rollback()',
    '  else tm.commit(tx);',
    '  throw ex;',
    '} finally {',
    '  cleanup();      // unbind + return connection to pool',
    '}'];
  $('iCode').innerHTML=code.map((l,i)=>`<span class="ln" data-l="${i}">${esc(l)}</span>`).join('');
  const steps=()=>[
    {a:0,l:[],t:'1 · Call',d:'The caller invokes <code>transferService.transfer()</code>. The injected bean is not your class: it is a <b>proxy</b> subclass that Spring created at startup.',con:'—',tl:0},
    {a:1,l:[1],t:'2 · Proxy intercepts',d:'The proxy passes the call to <b>TransactionInterceptor</b>, which reads the @Transactional settings: propagation, isolation, timeout, readOnly and rollback rules.',con:'—',tl:0},
    {a:2,l:[2],t:'3 · Ask the TransactionManager',d:'<code>getTransaction(attr)</code> checks the current thread for an active TX. The <b>propagation</b> setting then decides whether to join it, start a new one, suspend it or throw an error.',con:'—',tl:0},
    {a:3,l:[3,4],t:'4 · Open & bind connection',d:'It borrows a JDBC Connection from the pool, sets <code>autoCommit=false</code> and the isolation level, then <b>binds the connection to the current thread</b> (ThreadLocal).',con:'Connection #7 · autoCommit=false · isolation=DEFAULT',tl:1},
    {a:4,l:[6],t:'5 · Your method runs',d:'Every repository, JdbcTemplate or EntityManager call looks in the ThreadLocal and finds the <b>same connection</b>. That shared connection is how they all end up in one transaction.',con:'Connection #7 · executing UPDATE A, UPDATE B',tl:1},
    $('iFail').checked
      ? {a:3,l:[9,10,12],t:'6 · Rollback',d:'An exception escaped the method. <code>rollbackOn(ex)</code> returns true for RuntimeException and Error, so it calls <code>con.rollback()</code> and rethrows the exception to the caller.',con:'Connection #7 · ROLLBACK ↺',tl:1,bad:1}
      : {a:3,l:[7],t:'6 · Commit',d:'The method returned normally, so <code>tm.commit()</code> runs. JPA flushes pending changes, then <code>con.commit()</code> runs and the data becomes visible to others.',con:'Connection #7 · COMMIT ✓',tl:1},
    {a:3,l:[14],t:'7 · Cleanup',d:'It unbinds the connection from the thread, restores autoCommit and returns the connection to the pool (HikariCP).',con:'Connection #7 → back in pool',tl:0}];
  let si=0, auto=null;
  function drawStep(){
    const S=steps(), s=S[si];
    document.querySelectorAll('#actors .actor').forEach((e,i)=>e.classList.toggle('on',i===s.a));
    document.querySelectorAll('#iCode .ln').forEach(e=>e.classList.toggle('hl',s.l.includes(+e.dataset.l)));
    $('iTitle').textContent=s.t; $('iDesc').innerHTML=s.d;
    $('iCon').textContent='Connection: '+s.con; $('iCon').classList.toggle('on',s.con!=='—');
    $('iTl').textContent=s.tl?'ThreadLocal: { dataSource → Connection #7 }':'ThreadLocal: empty';
    $('iTl').classList.toggle('on',!!s.tl);
    $('iDots').innerHTML=S.map((_,i)=>`<i class="${i<=si?'on':''}"></i>`).join('');
  }
  $('iNext').onclick=()=>{si=Math.min(si+1,6);drawStep()};
  $('iPrev').onclick=()=>{si=Math.max(si-1,0);drawStep()};
  $('iFail').onchange=drawStep;
  $('iPlay').onclick=()=>{ clearInterval(auto); si=0; drawStep(); auto=setInterval(()=>{ if(si>=6||!$('iCode')) return clearInterval(auto); si++; drawStep(); },1900); };
  drawStep();

  /* --- 04 Propagation --- */
  const PROPS=[
    ['REQUIRED','Join it','Create new','Default, used ~95% of the time'],
    ['REQUIRES_NEW','Suspend it, create new','Create new','Audit logs, things that must persist'],
    ['NESTED','Savepoint inside it','Create new','Optional sub-steps (JDBC only)'],
    ['SUPPORTS','Join it','Run without TX','Read helpers'],
    ['MANDATORY','Join it','Throw exception','Must be called inside a TX'],
    ['NOT_SUPPORTED','Suspend it, run without TX','Run without TX','Slow non-DB work'],
    ['NEVER','Throw exception','Run without TX','Guard: must not be in a TX']];
  let prop='REQUIRED';
  $('pgProps').innerHTML=PROPS.map(p=>`<button class="pill sm" data-p="${p[0]}">${p[0]}</button>`).join('');
  $('pgRef').querySelector('tbody').innerHTML=PROPS.map(p=>`<tr data-p="${p[0]}"><td><code>${p[0]}</code></td><td>${p[1]}</td><td>${p[2]}</td><td>${p[3]}</td></tr>`).join('');
  function pickProp(p){ prop=p; document.querySelectorAll('#pgProps .pill').forEach(b=>b.classList.toggle('on',b.dataset.p===p)); document.querySelectorAll('#pgRef tr[data-p]').forEach(r=>r.classList.toggle('hl',r.dataset.p===p)); runProp(); }
  document.querySelectorAll('#pgProps .pill,#pgRef tr[data-p]').forEach(b=>b.onclick=()=>pickProp(b.dataset.p));
  ['pgOuter','pgIF','pgOF'].forEach(id=>$(id).onchange=runProp);
  $('pgRun').onclick=runProp;

  function decide(p,outer,iF,oF){
    const joinLike=['REQUIRED','SUPPORTS','MANDATORY'];
    if(outer){
      if(joinLike.includes(p)) return {layout:'join',inner:(iF||oF)?'rb':'ok',outer:(iF||oF)?'rb':'ok',early:false,rbOnly:iF,
        msg:iF?'inner() joined TX #1 and threw, so Spring marked the <b>whole</b> TX rollback-only. outer() caught the exception, but at commit Spring throws <b>UnexpectedRollbackException</b> and everything rolls back.'
              :oF?'There is one shared TX, so the outer failure rolls back inner\'s writes too.':'There is one physical transaction, and both writes commit together when outer() ends.'};
      if(p==='REQUIRES_NEW') return {layout:'new',inner:iF?'rb':'ok',outer:oF?'rb':'ok',early:true,susp:true,
        msg:'TX #1 is <b>suspended</b>. inner() runs in TX #2 on a <b>second DB connection</b> and commits or rolls back on its own.'+(oF&&!iF?' inner() had already committed, so the outer rollback <b>cannot undo it</b>.':'')+(iF&&!oF?' Only inner rolled back, and outer committed normally.':'')};
      if(p==='NESTED') return {layout:'sp',inner:iF?'rb':(oF?'rb':'ok'),outer:oF?'rb':'ok',early:iF,
        msg:iF?'inner() failed, so Spring rolled back <b>to the savepoint</b> only. outer() continued and '+(oF?'then failed too, so everything rolled back.':'committed its own work.')
              :oF?'A savepoint lives <b>inside</b> TX #1, so when outer fails, inner\'s work is undone too. That is the key difference from REQUIRES_NEW.':'The savepoint was released and everything committed as one TX. NESTED needs JDBC savepoints (DataSourceTransactionManager); JpaTransactionManager does not support it.'};
      if(p==='NOT_SUPPORTED') return {layout:'none',inner:iF?'part':'auto',outer:oF?'rb':'ok',early:true,susp:true,
        msg:'TX #1 is suspended and inner() runs with <b>no transaction</b>. Its writes auto-commit one statement at a time, and nothing rolls them back.'};
      return {layout:'err',inner:'never',outer:oF?'rb':'ok',early:true,
        msg:'NEVER forbids an active TX, so Spring throws <b>IllegalTransactionStateException</b> before inner() runs.'};
    }
    const o=oF?'autofail':'auto';
    if(['REQUIRED','REQUIRES_NEW','NESTED'].includes(p)) return {layout:'new',inner:iF?'rb':'ok',outer:o,early:true,
      msg:'There is no TX to join, so Spring creates a fresh one just for inner(). outer() has no TX, so its writes auto-commit'+(oF?' and survive its own failure ⚠':'')+'.'};
    if(p==='MANDATORY') return {layout:'err',inner:'never',outer:o,early:true,msg:'MANDATORY requires an existing TX, so Spring throws <b>IllegalTransactionStateException</b>.'};
    return {layout:'none',inner:iF?'part':'auto',outer:o,early:true,msg:'No TX exists and none is created, so every statement auto-commits'+(iF||oF?' and failures leave partial data ⚠':'')+'.'};
  }
  const LBL={ok:'✓ COMMITTED',rb:'↺ ROLLED BACK',auto:'✓ saved (auto-commit)',autofail:'⚠ saved anyway (no TX to undo)',part:'⚠ partial (no rollback)',never:'— never ran'};
  function chip(id,sql){return `<div class="chip" id="${id}"><code>${sql}</code><span class="st"></span></div>`}
  function setChip(id,cls,txt){const c=$(id); if(!c) return; c.className='chip '+cls; c.querySelector('.st').textContent=txt;}
  function runProp(){
    const outer=$('pgOuter').checked,iF=$('pgIF').checked,oF=$('pgOF').checked,r=decide(prop,outer,iF,oF);
    const oCls=outer?'tx1':'notx', oTtl=outer?'outer() · TX #1':'outer() · no TX';
    const innerTx = r.layout==='new' ? (outer?'tx2':'tx1') : r.layout==='none'?'notx':r.layout==='err'?'err':'tx1';
    const iTtl={join:'inner() · joined TX #1',sp:'⚑ inner() · savepoint in TX #1',new:outer?'inner() · NEW TX #2':'inner() · new TX #1',none:'inner() · no TX',err:'inner() · ✗ IllegalTransactionStateException'}[r.layout];
    const innerHtml=`<div class="pbox ${innerTx} ${r.layout==='join'?'joined':''}" id="pgI"><div class="ttl">${iTtl}</div>${chip('cI','INSERT INTO audit_log')}</div>`;
    const inside=r.layout==='join'||r.layout==='sp';
    $('pgStage').innerHTML=`<div class="pbox ${oCls}" id="pgO"><span class="badge" id="bSusp">⏸ suspended</span><span class="badge red" id="bRbo">rollback-only</span><div class="ttl">${oTtl}</div>${chip('cO','INSERT INTO orders')}${inside?innerHtml:''}</div>${inside?'':innerHtml}`;
    $('pgMsg').innerHTML='Running…';
    seq('pg',[
      [250,()=>{ $('pgO').classList.add('active'); setChip('cO','run','writing…'); }],
      [800,()=>{ $('pgI').classList.add('active'); if(r.susp) $('bSusp').classList.add('on');
                 if(r.layout==='err') setChip('cI','never','✗ blocked'); else if(iF) setChip('cI','boom','💥 throws RuntimeException'); else setChip('cI','run','writing…'); }],
      [900,()=>{ $('bSusp').classList.remove('on'); if(r.rbOnly) $('bRbo').classList.add('on');
                 if(r.early) setChip('cI',r.inner,LBL[r.inner]); else if(!iF) setChip('cI','run','done, waiting for outer…'); }],
      [900,()=>{ if(oF) setChip('cO','boom','💥 outer throws'); }],
      [700,()=>{ setChip('cO',r.outer,LBL[r.outer]); if(!r.early) setChip('cI',r.inner,LBL[r.inner]); $('pgMsg').innerHTML=r.msg; }]
    ]);
  }
  pickProp('REQUIRED');

  /* --- 05 Isolation --- */
  const LV=['READ_UNCOMMITTED','READ_COMMITTED','REPEATABLE_READ','SERIALIZABLE'];
  const AN=['Dirty read','Non-repeatable read','Phantom read'];
  const SC=[
    {kind:'val',v:1000,def:'<b>Dirty read:</b> T1 reads a change from T2 that T2 has <b>not committed</b> yet.',steps:[
      {lane:2,sql:'BEGIN; UPDATE acct SET balance = 500',db:{pending:500}},
      {lane:1,sql:'SELECT balance',read:b=>b?['500','bad']:['1000','good']},
      {lane:2,sql:'ROLLBACK',db:{pending:null}}],
     verdict:['T1 used ₹500, a value that never really existed.','T1 only ever sees committed data.']},
    {kind:'val',v:1000,def:'<b>Non-repeatable read:</b> T1 reads the same row twice and gets different values.',steps:[
      {lane:1,sql:'BEGIN; SELECT balance',read:()=>['1000','neu']},
      {lane:2,sql:'UPDATE acct SET balance = 500; COMMIT',db:{v:500}},
      {lane:1,sql:'SELECT balance   -- again',read:b=>b?['500','bad']:['1000','good']}],
     verdict:['Same query in the same TX gave a different answer.','T1 keeps reading from its own snapshot.']},
    {kind:'rows',v:3,def:'<b>Phantom read:</b> T1 re-runs a range query and gets <b>new rows</b> that another TX inserted.',steps:[
      {lane:1,sql:'BEGIN; SELECT COUNT(*) FROM orders WHERE amount > 100',read:()=>['3','neu']},
      {lane:2,sql:'INSERT INTO orders(amount) VALUES (200); COMMIT',db:{v:4},ser:1},
      {lane:1,sql:'SELECT COUNT(*) …   -- again',read:b=>b?['4','bad']:['3','good']}],
     verdict:['A "phantom" row appeared in the middle of T1.','The range stayed stable for T1.']}];
  let lv=1, an=0, db={};
  const possible=(l,a)=>l<=a;
  $('isoAn').innerHTML=AN.map((a,i)=>`<button class="pill sm" data-a="${i}">${a}</button>`).join('');
  $('isoLv').innerHTML=LV.map((l,i)=>`<button class="pill sm" data-l="${i}">${l}</button>`).join('');
  document.querySelectorAll('#isoAn .pill').forEach(b=>b.onclick=()=>{an=+b.dataset.a;playIso()});
  document.querySelectorAll('#isoLv .pill').forEach(b=>b.onclick=()=>{lv=+b.dataset.l;playIso()});
  $('isoPlay').onclick=playIso;
  function drawDb(){
    const s=SC[an];
    $('isoDb').innerHTML = s.kind==='val'
      ? `<div class="lbl">DB · committed</div><b>₹${db.v}</b>${db.pending!=null?`<div class="ghost">T2 uncommitted: ₹${db.pending}</div>`:''}`
      : `<div class="lbl">DB · orders &gt; 100</div><b>${db.v} rows</b><div class="rows">${Array.from({length:db.v},(_,i)=>`<i class="${i>=3?'new':''}"></i>`).join('')}</div>${db.wait?`<div class="ghost">${db.wait}</div>`:''}`;
  }
  function drawMx(){
    $('isoMx').innerHTML=`<tr><th>Level</th>${AN.map((a,i)=>`<th class="${i===an?'col':''}">${a}</th>`).join('')}</tr>`+
      LV.map((l,li)=>`<tr data-l="${li}" class="${li===lv?'hl':''}"><td><code>${l}</code></td>${AN.map((_,ai)=>`<td class="${ai===an?'col':''}">${possible(li,ai)?'<span class="p">⚠ possible</span>':'<span class="x">✓ prevented</span>'}</td>`).join('')}</tr>`).join('');
    document.querySelectorAll('#isoMx tr[data-l]').forEach(r=>r.onclick=()=>{lv=+r.dataset.l;playIso()});
  }
  function playIso(){
    document.querySelectorAll('#isoAn .pill').forEach(b=>b.classList.toggle('on',+b.dataset.a===an));
    document.querySelectorAll('#isoLv .pill').forEach(b=>b.classList.toggle('on',+b.dataset.l===lv));
    drawMx();
    const s=SC[an], bad=possible(lv,an);
    $('isoDef').innerHTML=s.def;
    db={v:s.v,pending:null}; drawDb();
    const tl=$('isoTl'); tl.innerHTML='<div class="h h1">T1 (your report)</div><div></div><div class="h h2">T2 (another user)</div>';
    const v=$('isoVerdict'); v.className='verdict';
    const seqSteps=s.steps.map((st,i)=>[i?1300:400,()=>{
      let sql=esc(st.sql), extra='';
      if(st.read){ const [val,c]=st.read(bad); extra=` <span class="read ${c}">→ ${val} ${c==='bad'?'⚠':c==='good'?'✓':''}</span>`; }
      if(st.db){ if(st.ser&&lv===3){ db.wait='⏳ T2 blocks until T1 ends (or one TX aborts)'; extra=' <span class="read neu">⏳ waits</span>'; } else Object.assign(db,st.db); drawDb(); }
      const cell=`<div class="cell c${st.lane} mono">${sql}${extra}</div>`;
      tl.insertAdjacentHTML('beforeend', st.lane===1?`${cell}<div class="tix">t${i+1}</div><div class="cell empty"></div>`:`<div class="cell empty"></div><div class="tix">t${i+1}</div>${cell}`);
      requestAnimationFrame(()=>tl.querySelectorAll('.cell').forEach(c=>c.classList.add('show')));
    }]);
    seqSteps.push([1100,()=>{ v.textContent=(bad?'⚠ ':'✓ ')+s.verdict[bad?0:1]+`  (${LV[lv]})`; v.className='verdict show '+(bad?'bad':'good'); }]);
    seq('iso',seqSteps);
  }
  playIso();

  /* --- 06 Rollback rules --- */
  const RR=[
    {k:'RuntimeException',m:'💥 IllegalStateException',res:'rb',why:'Unchecked exceptions roll back by default.',
     code:'<span class="a">@Transactional</span>\n<span class="k">public void</span> pay() {\n  repo.save(payment);\n  <span class="k">throw new</span> IllegalStateException(<span class="s">"card declined"</span>);\n}'},
    {k:'Error',m:'💥 OutOfMemoryError',res:'rb',why:'Errors also roll back by default.',
     code:'<span class="a">@Transactional</span>\n<span class="k">public void</span> pay() {\n  repo.save(payment);\n  <span class="c">// JVM throws OutOfMemoryError</span>\n}'},
    {k:'Checked IOException',m:'💥 IOException',res:'ok',why:'This surprises many people: checked exceptions COMMIT by default, a rule inherited from EJB. The payment row is saved even though the method failed.',
     code:'<span class="a">@Transactional</span>\n<span class="k">public void</span> pay() <span class="k">throws</span> IOException {\n  repo.save(payment);\n  <span class="k">throw new</span> IOException(<span class="s">"gateway down"</span>);   <span class="c">// still COMMITS ⚠</span>\n}'},
    {k:'IOException + rollbackFor',m:'💥 IOException',res:'rb',why:'rollbackFor = Exception.class makes checked exceptions roll back too. Many teams set this everywhere.',
     code:'<span class="a">@Transactional</span>(rollbackFor = Exception.<span class="k">class</span>)\n<span class="k">public void</span> pay() <span class="k">throws</span> IOException {\n  repo.save(payment);\n  <span class="k">throw new</span> IOException(<span class="s">"gateway down"</span>);\n}'},
    {k:'Caught & swallowed',m:'↩ returns normally',res:'ok',why:'The proxy never sees an exception, so it commits whatever was half-done. Rethrow, or call TransactionAspectSupport.currentTransactionStatus().setRollbackOnly().',
     code:'<span class="a">@Transactional</span>\n<span class="k">public void</span> pay() {\n  <span class="k">try</span> {\n    repo.save(payment);\n    gateway.charge();            <span class="c">// throws</span>\n  } <span class="k">catch</span> (Exception e) {\n    log.warn(<span class="s">"failed"</span>, e);        <span class="c">// swallowed → COMMIT ⚠</span>\n  }\n}'},
    {k:'noRollbackFor',m:'💥 StockLowWarning',res:'ok',why:'You explicitly told Spring not to roll back for this exception type.',
     code:'<span class="a">@Transactional</span>(noRollbackFor = StockLowWarning.<span class="k">class</span>)\n<span class="k">public void</span> order() {\n  repo.save(order);\n  <span class="k">throw new</span> StockLowWarning();   <span class="c">// order still saved</span>\n}'}];
  $('rrOpts').innerHTML=RR.map((r,i)=>`<button class="pill sm" data-i="${i}">${r.k}</button>`).join('');
  document.querySelectorAll('#rrOpts .pill').forEach(b=>b.onclick=()=>runRR(+b.dataset.i));
  function runRR(i){
    const r=RR[i];
    document.querySelectorAll('#rrOpts .pill').forEach(b=>b.classList.toggle('on',+b.dataset.i===i));
    $('rrCode').innerHTML=r.code; $('rrWhy').textContent='';
    ['rrM','rrP','rrR'].forEach(id=>$(id).className='rr-node'); $('rrMx').textContent='running…'; $('rrRx').textContent='—';
    seq('rr',[
      [300,()=>{ $('rrM').classList.add(r.m.startsWith('💥')?'throw':'on'); $('rrMx').textContent=r.m; }],
      [700,()=>{ $('rrP').classList.add('on'); }],
      [700,()=>{ $('rrR').classList.add(r.res); $('rrRx').textContent=r.res==='rb'?'↺ ROLLBACK':'✓ COMMIT'; $('rrWhy').textContent=r.why; }]]);
  }
  runRR(0);

  /* --- 07 Self-invocation --- */
  function siReset(){ ['siC','siP','siT'].forEach(id=>$(id).className='n'); ['siT1','siT2'].forEach(id=>$(id).className='m'); $('siPm').textContent='TX logic lives here'; }
  $('siExt').onclick=()=>{ siReset(); $('siMsg').textContent='Calling through the injected bean…'; seq('si',[
    [200,()=>$('siC').classList.add('on')],
    [700,()=>{$('siP').classList.add('on');$('siPm').textContent='✓ starts a NEW TX (REQUIRES_NEW)';}],
    [800,()=>{$('siT').classList.add('on');$('siT2').classList.add('on');}],
    [500,()=>$('siMsg').innerHTML='✓ The call went <b>through the proxy</b>, so REQUIRES_NEW was applied.']]); };
  $('siSelf').onclick=()=>{ siReset(); $('siMsg').textContent='placeOrder() calls this.save()…'; seq('si',[
    [200,()=>$('siC').classList.add('on')],
    [700,()=>{$('siP').classList.add('on');$('siPm').textContent='TX for placeOrder() only';}],
    [800,()=>{$('siT').classList.add('on');$('siT1').classList.add('on');}],
    [900,()=>{$('siT2').classList.add('on');$('siP').className='n skip';$('siPm').textContent='✗ bypassed: this = raw object';}],
    [500,()=>$('siMsg').innerHTML='✗ <code>this.save()</code> is a plain Java call on the real object. The proxy never sees it, so <b>REQUIRES_NEW is silently ignored</b> and save() runs in placeOrder\'s TX.']]); };

  /* --- 08 Quiz --- */
  const Q=[
    {q:'A.methodA() (REQUIRED) calls B.methodB() (REQUIRED). methodB throws a RuntimeException and methodA catches it. What happens at the end of methodA?',
     o:['methodA commits normally','UnexpectedRollbackException is thrown and everything rolls back','Only methodB\'s work rolls back'],a:1,w:'They share one TX, and methodB marked it rollback-only. Catching the exception does not clear that flag.'},
    {q:'An audit row must be saved even if the main business TX rolls back. Which propagation should the audit method use?',
     o:['REQUIRED','NESTED','REQUIRES_NEW','SUPPORTS'],a:2,w:'REQUIRES_NEW commits independently. With NESTED, the audit row would be undone by the outer rollback.'},
    {q:'A @Transactional method (no extra attributes) throws IOException. What happens to its DB writes?',
     o:['Rolled back','Committed','Depends on the DB'],a:1,w:'Checked exceptions commit by default. Add rollbackFor = Exception.class to change that.'},
    {q:'Which level prevents dirty reads but still allows non-repeatable reads?',
     o:['READ_UNCOMMITTED','READ_COMMITTED','REPEATABLE_READ','SERIALIZABLE'],a:1,w:'READ_COMMITTED only shows committed data, but a row can change between two reads.'},
    {q:'What does Isolation.DEFAULT mean?',
     o:['Always READ_COMMITTED','Always SERIALIZABLE','The underlying database\'s default level'],a:2,w:'PostgreSQL, Oracle and SQL Server default to READ_COMMITTED. MySQL InnoDB defaults to REPEATABLE_READ.'},
    {q:'Why does this.save() ignore save()\'s @Transactional settings?',
     o:['@Transactional only works on interfaces','The call goes to the raw object, not the proxy','save() must be static'],a:1,w:'The TX logic lives in the proxy. Calls through this skip it.'},
    {q:'What is the main difference between NESTED and REQUIRES_NEW?',
     o:['NESTED uses a savepoint in the same physical TX, so an outer rollback undoes it too','NESTED opens a second connection','There is no difference'],a:0,w:'REQUIRES_NEW is a separate TX on its own connection, while NESTED is a savepoint inside the outer TX.'},
    {q:'What hidden production risk comes with heavy use of REQUIRES_NEW?',
     o:['Dirty reads','Connection pool exhaustion or deadlock, because each call holds two connections','Slower class loading'],a:1,w:'The outer connection stays held while inner borrows another. Under load, the pool can run dry.'},
    {q:'Inside a TX you call an @Async method that writes to the DB. Does that write join your TX?',
     o:['Yes, always','No, it runs on another thread and the TX is ThreadLocal-bound','Only with REQUIRED'],a:1,w:'The transaction is bound to the thread, and the async thread has no TX unless it starts its own.'},
    {q:'What does readOnly = true really do?',
     o:['Throws an exception on any INSERT/UPDATE','Acts as an optimization hint: Hibernate skips dirty checking/flush, and the driver or DB may optimize','Locks the tables'],a:1,w:'It is a hint. Some drivers or DBs enforce it, but you should not rely on it as a security guard.'},
    {q:'What is a phantom read?',
     o:['Reading a row another TX hasn\'t committed','A repeated range query returns new rows inserted by another TX','Losing an update'],a:1,w:'The rows themselves didn\'t change, but new matching rows appeared.'},
    {q:'You put @Transactional on a private method. What happens?',
     o:['It works normally','It is silently ignored, because the proxy cannot intercept private methods','It fails to compile'],a:1,w:'The proxy can only intercept public, overridable methods.'}];
  quiz(Q,'quiz');
}

