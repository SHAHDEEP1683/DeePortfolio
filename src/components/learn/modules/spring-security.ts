// @ts-nocheck
/* Interactive module. Generated from spring-boot-learn.html; the markup is static and init() wires up the animations. */
import { $, esc, seq, quiz, timers } from '../engine';

export const html = `<nav class="subnav"><div><a href="#x-what">1 · Basics</a><a href="#x-vs">2 · Without vs With</a><a href="#x-chain">3 · Filter chain</a><a href="#x-login">4 · Login flow</a><a href="#x-jwt">5 · JWT</a><a href="#x-authz">6 · Authorization</a><a href="#x-csrf">7 · CSRF & CORS</a><a href="#x-pw">8 · Passwords</a><a href="#x-pit">9 · Traps</a><a href="#x-quiz">10 · Quiz</a></div></nav><div class="lm-main">
  <section id="x-what">
    <h2><span>01 · Basics</span>Four words you must know</h2>
    <p class="lead">On <b>every request</b>, Spring Security answers two questions: <i>who are you?</i> and <i>are you allowed to do this?</i></p>
    <div class="grid4">
      <div class="acid"><b>🪪</b>Authentication<br><small>Who are you? Checked with a login form, a token or a certificate.</small></div>
      <div class="acid"><b>🔑</b>Authorization<br><small>Are you allowed? Decided by roles, rules and ownership.</small></div>
      <div class="acid"><b>👤</b>Principal + Authorities<br><small>The user, plus what they hold: <code>ROLE_ADMIN</code>, <code>orders:read</code></small></div>
      <div class="acid"><b>🧵</b>SecurityContext<br><small>Holds the current user for this request, on a ThreadLocal</small></div>
    </div>
    <div class="note"><b>401 Unauthorized</b> means "I don't know who you are" (authentication failed). <b>403 Forbidden</b> means "I know who you are, but no" (authorization failed).</div>
  </section>

  <section id="x-vs">
    <h2><span>02 · See the difference</span>Without vs with Spring Security</h2>
    <p class="lead">Three different people call <code>GET /api/admin/users</code>. Pick one.</p>
    <div class="btns" id="vsWho"></div>
    <div class="btns"><button class="btn primary" id="vsSend">▶ Send request</button></div>
    <div class="grid2">
      <div class="panel"><h3>❌ No security</h3><div class="flow3" id="fNo"></div><div class="resp" id="rNo"></div></div>
      <div class="panel"><h3>✅ With Spring Security</h3><div class="flow3" id="fYes"></div><div class="resp" id="rYes"></div></div>
    </div>
  </section>

  <section id="x-chain">
    <h2><span>03 · Under the hood</span>The filter chain, step by step</h2>
    <p class="lead">Every request walks this chain before it reaches your controller. Pick a scenario and watch where it stops.</p>
    <div class="btns" id="fcSc"></div>
    <div class="btns"><button class="btn" id="fcPrev">◀ Prev</button><button class="btn primary" id="fcNext">Next ▶</button><button class="btn" id="fcPlay">⏵ Auto-play</button></div>
    <div class="int-wrap">
      <div class="fchain" id="fcList"></div>
      <div>
        <div class="stepcard"><h4 id="fcTitle"></h4><div id="fcDesc" style="font-size:.88rem"></div>
          <div class="state"><div id="fcCtx"></div><div id="fcRes"></div></div><div class="dots" id="fcDots"></div></div>
        <pre class="codepane" id="fcCode"></pre>
      </div>
    </div>
  </section>

  <section id="x-login">
    <h2><span>04 · Login flow</span>Who actually checks the password?</h2>
    <p class="lead">A username and password login. Pick a case and watch the <b>Authentication object</b> as it travels through each component.</p>
    <div class="btns" id="lgSc"></div>
    <div class="actors" id="lgActors"></div>
    <div class="int-wrap">
      <div class="stepcard"><h4 id="lgTitle">Pick a case ↑</h4><div id="lgDesc" style="font-size:.88rem"></div></div>
      <div class="tokcard" id="lgTok"></div>
    </div>
<pre><span class="a">@Bean</span>
UserDetailsService users(UserRepository repo) {
  <span class="k">return</span> username -> repo.findByEmail(username)
      .map(u -> User.withUsername(u.getEmail())
                    .password(u.getPasswordHash())   <span class="c">// "{bcrypt}$2a$10$..."</span>
                    .roles(u.getRole())              <span class="c">// "ADMIN" → ROLE_ADMIN</span>
                    .build())
      .orElseThrow(() -> <span class="k">new</span> UsernameNotFoundException(username));
}

<span class="a">@Bean</span>
PasswordEncoder passwordEncoder() {
  <span class="k">return</span> PasswordEncoderFactories.createDelegatingPasswordEncoder();  <span class="c">// bcrypt by default</span>
}</pre>
  </section>

  <section id="x-jwt">
    <h2><span>05 · JWT</span>What's inside a token, and why tampering fails</h2>
    <p class="lead">This is a <b>real HS256 token</b>, signed in your browser. Change it, then send it and watch the server verify it.</p>
    <div class="btns">
      <button class="btn" id="jwFresh">↺ New valid token</button>
      <button class="btn" id="jwTamper">✎ Tamper: role → ADMIN</button>
      <button class="btn" id="jwExpire">⏰ Make it expired</button>
      <button class="btn primary" id="jwSend">▶ Send with Authorization: Bearer …</button>
    </div>
    <div class="jwt mono" id="jwtRaw"></div>
    <div class="grid3">
      <div class="jp"><h5 class="j1">Header</h5><pre id="jwtH"></pre></div>
      <div class="jp" id="jwtPBox"><h5 class="j2">Payload (claims)</h5><pre id="jwtP"></pre></div>
      <div class="jp"><h5 class="j3">Signature</h5><pre id="jwtS"></pre></div>
    </div>
    <div class="checks" id="jwtChecks"></div>
    <div class="pg-msg" id="jwtMsg"></div>
    <table class="ref">
      <thead><tr><th></th><th>Session (stateful)</th><th>JWT (stateless)</th></tr></thead>
      <tbody>
        <tr><td>Where the state lives</td><td>Server memory or Redis</td><td>Inside the token</td></tr>
        <tr><td>Client sends</td><td><code>JSESSIONID</code> cookie</td><td><code>Authorization: Bearer …</code></td></tr>
        <tr><td>Logout / revoke</td><td>✓ Easy: delete the session</td><td>✗ Hard: wait for exp, or keep a denylist</td></tr>
        <tr><td>Many servers</td><td>Needs a shared session store</td><td>✓ Any server can verify it</td></tr>
        <tr><td>CSRF risk</td><td>Yes (cookie), so keep CSRF on</td><td>No (header)</td></tr>
      </tbody>
    </table>
    <div class="note">The payload is only <b>Base64-encoded, not encrypted</b>, so anyone holding the token can read it. Never put passwords or personal secrets in it.</div>
  </section>

  <section id="x-authz">
    <h2><span>06 · Authorization</span>URL rules: the first match wins</h2>
    <p class="lead">Rules are checked from <b>top to bottom</b>, and the first one that matches decides. Pick a rule order, a path and a user.</p>
    <div class="btns" id="azOrder"></div>
    <div class="btns" id="azPath"></div>
    <div class="btns" id="azRole"></div>
    <div class="btns"><button class="btn primary" id="azRun">▶ Check access</button></div>
    <div class="rules" id="azRules"></div>
    <div class="pg-msg" id="azMsg"></div>
    <div class="grid2" style="margin-top:14px">
      <div class="attr"><code>Method security</code>: needs <code>@EnableMethodSecurity</code>
<pre><span class="a">@PreAuthorize</span>(<span class="s">"hasRole('ADMIN') or #userId == authentication.name"</span>)
<span class="k">public</span> User getUser(String userId) { ... }

<span class="a">@PostAuthorize</span>(<span class="s">"returnObject.owner == authentication.name"</span>)
<span class="k">public</span> Order getOrder(Long id) { ... }</pre></div>
      <div class="attr"><code>hasRole vs hasAuthority</code><br><br>
        <code>hasRole("ADMIN")</code> checks for the authority <b>ROLE_ADMIN</b>, adding the prefix for you.<br><br>
        <code>hasAuthority("orders:write")</code> checks the exact string.<br><br>
        Use <b>roles</b> for coarse groups (USER, ADMIN) and <b>authorities</b> for fine-grained permissions.</div>
    </div>
  </section>

  <section id="x-csrf">
    <h2><span>07 · CSRF and CORS</span>Two browser rules people often mix up</h2>
    <div class="grid2">
      <div class="panel"><h3>🎣 CSRF: a forged request that rides on your cookie</h3>
        <div class="btns"><label class="tg"><input type="checkbox" id="csOn" checked> CSRF protection ON</label><button class="btn primary" id="csRun">▶ Run attack</button></div>
        <div class="si sm"><div class="n" id="csE">evil.com<span class="m">hidden form</span></div><div class="n" id="csB">Your browser<span class="m">🍪 bank session</span></div><div class="n" id="csS">bank.com<span class="m">POST /transfer</span></div></div>
        <div class="si-msg" id="csMsg">Press Run attack.</div></div>
      <div class="panel"><h3>🌐 CORS: may this origin read the response?</h3>
        <div class="btns"><label class="tg"><input type="checkbox" id="coOn" checked> API allows localhost:3000</label><button class="btn primary" id="coRun">▶ Call the API</button></div>
        <div class="si sm"><div class="n" id="coA">React app<span class="m">localhost:3000</span></div><div class="n" id="coB">Browser<span class="m">enforces CORS</span></div><div class="n" id="coS">Spring API<span class="m">localhost:8080</span></div></div>
        <div class="si-msg" id="coMsg">Press Call the API.</div></div>
    </div>
<pre><span class="a">@Bean</span>
CorsConfigurationSource corsConfigurationSource() {
  <span class="k">var</span> c = <span class="k">new</span> CorsConfiguration();
  c.setAllowedOrigins(List.of(<span class="s">"http://localhost:3000"</span>));
  c.setAllowedMethods(List.of(<span class="s">"GET"</span>, <span class="s">"POST"</span>, <span class="s">"PUT"</span>, <span class="s">"DELETE"</span>));
  c.setAllowedHeaders(List.of(<span class="s">"Authorization"</span>, <span class="s">"Content-Type"</span>));
  <span class="k">var</span> src = <span class="k">new</span> UrlBasedCorsConfigurationSource();
  src.registerCorsConfiguration(<span class="s">"/api/**"</span>, c);
  <span class="k">return</span> src;                 <span class="c">// picked up by http.cors(withDefaults())</span>
}</pre>
    <div class="note"><b>CSRF</b> matters when the browser sends credentials <b>automatically</b>, as it does with session cookies. With a JWT in the <code>Authorization</code> header you can disable CSRF, but if you store the JWT in a cookie, keep CSRF on.<br>
    <b>CORS</b> is enforced by the <b>browser</b>, not the server. curl and Postman ignore it, so CORS is not access control.</div>
  </section>

  <section id="x-pw">
    <h2><span>08 · Passwords</span>Why we store salted, slow hashes</h2>
    <p class="lead">Type a password and press Hash a few times. Watch which rows change.</p>
    <div class="btns"><input class="inp" id="pwIn" value="secret123"><button class="btn primary" id="pwGo">#️⃣ Hash it</button></div>
    <div class="pwrow"><div>❌ <b>Plain text</b><br><small>A DB leak exposes every password</small></div><div class="h" id="pw1"></div></div>
    <div class="pwrow"><div>⚠ <b>SHA-256, no salt</b><br><small>Fast, and the same every time, so rainbow tables crack it</small></div><div class="h" id="pw2"></div></div>
    <div class="pwrow"><div>✅ <b>Salt + slow hash</b> (the BCrypt idea)<br><small>A new random salt every time</small></div><div class="h" id="pw3"></div></div>
    <div class="pg-msg" id="pwMsg"></div>
    <div class="note">Real BCrypt output looks like <code>$2a$10$N9qo8uLOickgx2ZMRZoMye…</code>: <b>version · cost (2¹⁰ rounds) · 22-char salt · hash</b>. The last row of this demo uses SHA-256 with a random salt only to show the idea. Real BCrypt is deliberately <b>slow</b> (about 100 ms per hash), which makes brute force very expensive.</div>
  </section>

  <section id="x-pit">
    <h2><span>09 · Traps</span>Common Spring Security mistakes</h2>
    <div class="grid2">
      <div class="pit"><h4>1. Role prefix mismatch</h4><span class="bad">✗ The user has authority <code>"ADMIN"</code>, but the rule is <code>hasRole("ADMIN")</code>, which looks for ROLE_ADMIN, so the result is always 403</span><br><span class="fix">✓ Pair <code>.roles()</code> with <code>hasRole()</code>, and <code>.authorities()</code> with <code>hasAuthority()</code></span></div>
      <div class="pit"><h4>2. Broad rule before a specific one</h4><span class="bad">✗ <code>/api/**</code> above <code>/api/admin/**</code> means the admin rule is never reached</span><br><span class="fix">✓ List specific rules first, and end with <code>anyRequest().denyAll()</code></span></div>
      <div class="pit"><h4>3. Disabling CSRF with session login</h4><span class="bad">✗ <code>csrf.disable()</code> plus a JSESSIONID cookie opens you to forged requests</span><br><span class="fix">✓ Disable CSRF only for APIs that use header tokens</span></div>
      <div class="pit"><h4>4. Secrets in the JWT payload</h4><span class="bad">✗ Base64 is readable by anyone</span><br><span class="fix">✓ Put only an id and roles in it, or use JWE if you must encrypt</span></div>
      <div class="pit"><h4>5. Long-lived JWTs</h4><span class="bad">✗ A stolen token keeps working for days, and you can't revoke it</span><br><span class="fix">✓ Use a 5–15 min access token plus a rotating refresh token</span></div>
      <div class="pit"><h4>6. Weak HS256 secret</h4><span class="bad">✗ A secret like <code>"secret"</code> can be brute-forced offline from a single token</span><br><span class="fix">✓ Use a random key of 256 bits or more, or RS256 with a key pair</span></div>
      <div class="pit"><h4>7. @PreAuthorize does nothing</h4><span class="bad">✗ You forgot <code>@EnableMethodSecurity</code>, or the method is called via <code>this.</code> (the same proxy trap as transactions)</span><br><span class="fix">✓ Enable method security, and call the method through the bean</span></div>
      <div class="pit"><h4>8. web.ignoring() for public URLs</h4><span class="bad">✗ It skips the whole chain, so there are no security headers and no context</span><br><span class="fix">✓ Use <code>permitAll()</code> inside authorizeHttpRequests</span></div>
    </div>
  </section>

  <section id="x-quiz">
    <h2><span>10 · Test yourself</span>Advanced MCQ</h2>
    <div id="quiz"></div><div class="score" id="score"></div>
    <div class="btns"><button class="btn" id="qReset">↺ Retry quiz</button></div>
  </section>
</div>`;

export function init(){
  const TE=new TextEncoder();
  const b64u=bytes=>btoa(String.fromCharCode(...bytes)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  const b64j=o=>b64u(TE.encode(JSON.stringify(o)));
  const fnv=s=>{let h=2166136261;for(const ch of s){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)>>>0;}return h.toString(16).padStart(8,'0');};
  const pills=(id,arr,key)=>{$(id).innerHTML=arr.map((x,i)=>`<button class="pill sm" data-${key}="${i}">${x}</button>`).join('');};
  const mark=(id,key,i)=>document.querySelectorAll(`#${id} .pill`).forEach(b=>b.classList.toggle('on',+b.dataset[key]===i));

  /* --- 02 Without vs With --- */
  const WHO=[{k:'anon',n:'🕶 Anonymous',i:'🕶'},{k:'user',n:'👤 Alice · ROLE_USER',i:'👤'},{k:'admin',n:'🛡 Bob · ROLE_ADMIN',i:'🛡'}];
  let who=0;
  pills('vsWho',WHO.map(w=>w.n),'i');
  document.querySelectorAll('#vsWho .pill').forEach(b=>b.onclick=()=>{who=+b.dataset.i;sendVs();});
  $('vsSend').onclick=sendVs;
  const flow=(id,mid)=>$(id).innerHTML=`<div class="rr-node" id="${id}1">Client<b>${WHO[who].i}</b></div><span class="arr">→</span><div class="rr-node" id="${id}2">${mid}<b>…</b></div><span class="arr">→</span><div class="rr-node" id="${id}3">Controller<b>/admin/users</b></div>`;
  function sendVs(){
    mark('vsWho','i',who);
    flow('fNo','Server'); flow('fYes','Security filters');
    $('rNo').className=$('rYes').className='resp'; $('rNo').innerHTML=$('rYes').innerHTML='Sending GET /api/admin/users…';
    const w=WHO[who].k, data='[{"email":"alice@shop.io","salary":90000}, …]';
    const Y= w==='admin'?{c:'ok',s:'200 OK ✓',b:data,n:'Bob is an admin, so access is allowed.'}
          : w==='user'?{c:'bad',s:'403 Forbidden',b:'{"error":"Access Denied"}',n:'Alice is logged in but lacks ROLE_ADMIN, so <b>authorization</b> failed.'}
          :{c:'bad',s:'401 Unauthorized',b:'WWW-Authenticate: Bearer',n:'No identity was provided, so <b>authentication</b> is missing.'};
    seq('vs',[
      [200,()=>{$('fNo1').classList.add('on');$('fYes1').classList.add('on');}],
      [800,()=>{ $('fNo2').classList.add('on'); $('fNo2').querySelector('b').textContent='no checks';
                 $('fYes2').classList.add(Y.c==='ok'?'ok':'rb'); $('fYes2').querySelector('b').textContent=Y.c==='ok'?'✓ passed':'✗ stopped'; }],
      [800,()=>{ $('fNo3').classList.add(w==='admin'?'ok':'rb'); if(Y.c==='ok') $('fYes3').classList.add('ok');
                 $('rNo').className='resp leak'; $('rNo').innerHTML=`<b>200 OK ⚠</b><code>${esc(data)}</code><br>${w==='admin'?'It looks fine, but only by luck: <b>anyone</b> gets the same response.':'⚠ Salary data leaked to '+(w==='anon'?'a complete stranger':'a normal user')+'.'}`;
                 $('rYes').className='resp '+Y.c; $('rYes').innerHTML=`<b>${Y.s}</b><code>${esc(Y.b)}</code><br>${Y.n}`; }]]);
  }
  sendVs();

  /* --- 03 Filter chain --- */
  const F=['Tomcat → DelegatingFilterProxy','FilterChainProxy','SecurityContextHolderFilter','CorsFilter','CsrfFilter','BearerTokenAuthenticationFilter','ExceptionTranslationFilter','AuthorizationFilter','DispatcherServlet → @RestController'];
  $('fcList').innerHTML=F.map((f,i)=>`<div class="f" data-f="${i}"><span>${f}</span><span class="fs"></span></div>`).join('');
  const C=['@Bean','SecurityFilterChain api(HttpSecurity http) throws Exception {','  return http',
    '    .securityMatcher("/api/**")            // FilterChainProxy picks this chain',
    '    .sessionManagement(s -> s.sessionCreationPolicy(STATELESS))',
    '    .cors(withDefaults())',
    '    .csrf(c -> c.disable())                // header tokens: no CSRF risk',
    '    .oauth2ResourceServer(o -> o.jwt(withDefaults()))',
    '    .exceptionHandling(e -> e',
    '        .authenticationEntryPoint(entry)   // → 401',
    '        .accessDeniedHandler(denied))      // → 403',
    '    .authorizeHttpRequests(a -> a',
    '        .requestMatchers("/api/admin/**").hasRole("ADMIN")',
    '        .anyRequest().authenticated())',
    '    .build();','}'];
  $('fcCode').innerHTML=C.map((l,i)=>`<span class="ln" data-l="${i}">${esc(l)}</span>`).join('');
  const SCN=[['admin','✓ Valid JWT · ROLE_ADMIN'],['none','✗ No token'],['user','✗ Valid JWT · ROLE_USER'],['bad','✗ Tampered / expired JWT']];
  let sc=0, fi=0, fauto=null;
  function fcSteps(k){
    const S=[
      {f:0,l:[],t:'1 · Request arrives',d:'<code>GET /api/admin/users</code>. Tomcat runs its servlet filters, and one of them, <b>DelegatingFilterProxy</b>, hands the request to Spring.'},
      {f:1,l:[3],t:'2 · Pick a chain',d:'<b>FilterChainProxy</b> picks the first <code>SecurityFilterChain</code> whose <code>securityMatcher</code> matches the URL. An app can have several chains, for example one for /api/** and one for /admin-ui/**.'},
      {f:2,l:[4],t:'3 · Prepare the SecurityContext',d:'<b>SecurityContextHolderFilter</b> puts a SecurityContext on a ThreadLocal. It starts empty because the API is stateless, and it is cleared after the response.'},
      {f:3,l:[5],t:'4 · CORS',d:'Answers preflight (OPTIONS) requests and checks the <code>Origin</code>. This is a normal GET from an allowed origin, so it passes.'},
      {f:4,l:[6],t:'5 · CSRF (disabled)',d:'This filter is skipped. The token travels in a header, and browsers never attach headers automatically, so CSRF isn\'t possible here.',skip:1}];
    if(k==='bad'){ S.push({f:5,l:[7,9],t:'6 · Token rejected',d:'The signature doesn\'t match, or <code>exp</code> is in the past, so it throws <b>InvalidBearerTokenException</b>. The AuthenticationEntryPoint replies <b>401</b> right away, and the rest of the chain never runs.',fail:1,res:'401 Unauthorized'}); return S; }
    S.push(k==='none'
      ? {f:5,l:[7],t:'6 · No token',d:'There is no <code>Authorization</code> header, so this filter does nothing. Later, AnonymousAuthenticationFilter puts an <b>anonymous</b> user into the context.',ctx:'AnonymousAuthenticationToken'}
      : {f:5,l:[7],t:'6 · Authenticate',d:'It reads <code>Authorization: Bearer eyJ…</code>, verifies the signature and expiry, and builds a <b>JwtAuthenticationToken</b>. That token goes into the SecurityContext.',ctx:'JwtAuthenticationToken · '+(k==='admin'?'bob · [ROLE_ADMIN]':'alice · [ROLE_USER]')});
    S.push({f:6,l:[8],t:'7 · Safety net',d:'<b>ExceptionTranslationFilter</b> wraps the rest of the chain in a try/catch and turns security exceptions into proper HTTP responses.'});
    if(k==='admin'){
      S.push({f:7,l:[11,12],t:'8 · Authorize',d:'Rules are checked top to bottom. <code>/api/admin/**</code> needs ROLE_ADMIN, and bob has it, so access is <b>granted</b> ✓'});
      S.push({f:8,l:[],t:'9 · Your controller runs',d:'DispatcherServlet calls your <code>@RestController</code>. You can read the user with <code>@AuthenticationPrincipal</code> or <code>SecurityContextHolder.getContext()</code>.',res:'200 OK',ok:1});
    } else {
      S.push({f:7,l:[11,12],t:'8 · Authorize',d:k==='user'?'The rule needs ROLE_ADMIN, but alice only has ROLE_USER, so it throws <b>AccessDeniedException</b>.':'The URL is protected and the caller is anonymous, so it throws <b>AccessDeniedException</b>.',fail:1});
      S.push(k==='user'
        ? {f:6,l:[10],t:'9 · Translate → 403',d:'ExceptionTranslationFilter catches it. The user <b>is</b> authenticated, so the AccessDeniedHandler replies <b>403 Forbidden</b>.',res:'403 Forbidden',fail:1}
        : {f:6,l:[9],t:'9 · Translate → 401',d:'ExceptionTranslationFilter catches it. The caller is anonymous, so it starts authentication through the AuthenticationEntryPoint and replies <b>401</b> with <code>WWW-Authenticate: Bearer</code>.',res:'401 Unauthorized',fail:1});
    }
    return S;
  }
  function fcDraw(){
    const S=fcSteps(SCN[sc][0]), s=S[fi], last=fi===S.length-1, past=S.slice(0,fi);
    let ctx='empty', res=null; S.slice(0,fi+1).forEach(x=>{if(x.ctx)ctx=x.ctx; if(x.res)res=x;});
    document.querySelectorAll('#fcList .f').forEach(e=>{
      const i=+e.dataset.f, v=past.find(x=>x.f===i); e.className='f'; let t='';
      if(i===s.f){ e.classList.add(s.fail?'fail':s.skip?'skip':'on'); t=s.fail?'✗':s.skip?'skipped':'▶'; }
      else if(v){ e.classList.add(v.skip?'skip':'done'); t=v.skip?'skipped':'✓'; }
      else if(last) e.classList.add('dim');
      e.querySelector('.fs').textContent=t;
    });
    document.querySelectorAll('#fcCode .ln').forEach(e=>e.classList.toggle('hl',s.l.includes(+e.dataset.l)));
    $('fcTitle').textContent=s.t; $('fcDesc').innerHTML=s.d;
    $('fcCtx').textContent='SecurityContext: '+ctx; $('fcCtx').className=ctx==='empty'?'':'on';
    $('fcRes').textContent='Response: '+(res?res.res:'… in progress'); $('fcRes').className=res?(res.ok?'good':'bad'):'';
    $('fcDots').innerHTML=S.map((_,i)=>`<i class="${i<=fi?'on':''}"></i>`).join('');
  }
  const fcPlay=()=>{ clearInterval(fauto); fi=0; fcDraw(); fauto=setInterval(()=>{ if(!$('fcList')||fi>=fcSteps(SCN[sc][0]).length-1) return clearInterval(fauto); fi++; fcDraw(); },1900); };
  pills('fcSc',SCN.map(x=>x[1]),'i');
  document.querySelectorAll('#fcSc .pill').forEach(b=>b.onclick=()=>{sc=+b.dataset.i;mark('fcSc','i',sc);fcPlay();});
  $('fcNext').onclick=()=>{clearInterval(fauto);fi=Math.min(fi+1,fcSteps(SCN[sc][0]).length-1);fcDraw();};
  $('fcPrev').onclick=()=>{clearInterval(fauto);fi=Math.max(fi-1,0);fcDraw();};
  $('fcPlay').onclick=fcPlay;
  mark('fcSc','i',0); fcDraw();

  /* --- 04 Login flow --- */
  const LA=['UsernamePasswordAuthenticationFilter','ProviderManager','DaoAuthenticationProvider','UserDetailsService','PasswordEncoder','SecurityContextHolder'];
  $('lgActors').innerHTML=LA.map(a=>`<div class="actor">${a}</div>`).join('');
  const LS=[['ok','✓ Correct password'],['wrong','✗ Wrong password'],['nouser','✗ Unknown user'],['locked','✗ Locked account']];
  pills('lgSc',LS.map(x=>x[1]),'i');
  const tok=(t,cls)=>{ $('lgTok').className='tokcard '+(cls||'');
    $('lgTok').innerHTML='<div style="font-weight:700;margin-bottom:6px">🎫 Authentication object</div><table>'+
      [['type',t.type],['principal',t.p],['credentials',t.c],['authorities',t.a],['authenticated',t.ok?'<b style="color:var(--acc)">true ✓</b>':'<b style="color:var(--bad)">false</b>']]
      .map(r=>`<tr><td>${r[0]}</td><td class="mono">${r[1]}</td></tr>`).join('')+'</table>'; };
  const act=a=>document.querySelectorAll('#lgActors .actor').forEach((e,j)=>e.classList.toggle('on',j===a));
  const say=(t,d)=>{$('lgTitle').textContent=t;$('lgDesc').innerHTML=d;};
  function runLogin(i){
    mark('lgSc','i',i);
    const k=LS[i][0], user=k==='nouser'?'"mallory"':'"alice"', pw=k==='wrong'?'"pa55word"':'"secret123"';
    const T0={type:'UsernamePasswordAuthenticationToken',p:user,c:pw,a:'[]',ok:false};
    const st=[
      [200,()=>{act(0);say('1 · Read the form','<code>POST /login</code> with username='+user+'. The filter wraps the credentials in an <b>unauthenticated</b> token.');tok(T0);}],
      [1600,()=>{act(1);say('2 · AuthenticationManager','<b>ProviderManager</b> loops over its AuthenticationProviders and asks each one: "do you support this token type?"');}],
      [1600,()=>{act(2);say('3 · DaoAuthenticationProvider','It says yes. To check the password, it first needs the stored user.');}]];
    if(k==='nouser'){
      st.push([1600,()=>{act(3);say('4 · Load the user','<code>loadUserByUsername("mallory")</code> finds no such row and throws <b>UsernameNotFoundException</b>.');}]);
      st.push([1700,()=>{act(2);say('5 · Hide the reason','The provider converts it to <b>BadCredentialsException</b> ("Bad credentials"), so attackers can\'t discover which usernames exist. The response is 401 or a redirect to <code>/login?error</code>.');tok(T0,'bad');}]);
    } else {
      st.push([1600,()=>{act(3);say('4 · Load the user','<code>loadUserByUsername("alice")</code> returns a <b>UserDetails</b>: <code>password="{bcrypt}$2a$10$N9qo8u…"</code>, <code>authorities=[ROLE_USER]</code>'+(k==='locked'?', <code>accountNonLocked=<b>false</b></code>':'')+'.');}]);
      if(k==='locked') st.push([1700,()=>{act(2);say('5 · Account status checks','These pre-checks run <b>before</b> the password is even compared. The account is locked, so it throws <b>LockedException</b>. Disabled and expired accounts are handled the same way.');tok(T0,'bad');}]);
      else {
        st.push([1600,()=>{act(4);say('5 · Compare the password','<code>encoder.matches('+pw+', storedHash)</code> hashes the input with the <b>salt stored in the hash</b> and compares the two results: '+(k==='wrong'?'<b style="color:var(--bad)">✗ false</b>':'<b style="color:var(--acc)">✓ true</b>'));}]);
        if(k==='wrong') st.push([1700,()=>{act(2);say('6 · Reject','The provider throws <b>BadCredentialsException</b>, the failure handler runs, and the response is 401 or <code>/login?error</code>.');tok(T0,'bad');}]);
        else {
          st.push([1700,()=>{act(2);say('6 · Build an authenticated token','It creates a <b>new</b> token with the UserDetails and its authorities. Then <code>eraseCredentials()</code> wipes the raw password from memory.');tok({type:'UsernamePasswordAuthenticationToken',p:'UserDetails(alice)',c:'null (erased)',a:'[ROLE_USER]',ok:true},'ok');}]);
          st.push([1700,()=>{act(5);say('7 · Remember the user','The token is stored in the <b>SecurityContext</b> and saved to the HTTP session (JSESSIONID cookie), or you issue a JWT instead. The success handler then redirects or returns 200.');}]);
        }
      }
    }
    seq('lg',st);
  }
  document.querySelectorAll('#lgSc .pill').forEach(b=>b.onclick=()=>runLogin(+b.dataset.i));
  tok({type:'—',p:'—',c:'—',a:'—',ok:false});

  /* --- 05 JWT --- */
  const SECRET='demo-server-secret-key-that-is-at-least-256-bits!';
  async function hmac(msg){
    if(window.crypto&&crypto.subtle){ const key=await crypto.subtle.importKey('raw',TE.encode(SECRET),{name:'HMAC',hash:'SHA-256'},false,['sign']);
      return b64u(new Uint8Array(await crypto.subtle.sign('HMAC',key,TE.encode(msg)))); }
    return 'demo'+fnv(SECRET+msg)+fnv(msg+SECRET);
  }
  const J={h:{alg:'HS256',typ:'JWT'},p:{},sig:'',changed:false};
  const now=()=>Math.floor(Date.now()/1000);
  const signing=()=>b64j(J.h)+'.'+b64j(J.p);
  function drawJwt(){
    $('jwtRaw').innerHTML=`<span class="j1">${b64j(J.h)}</span>.<span class="j2">${b64j(J.p)}</span>.<span class="j3">${J.sig}</span>`;
    $('jwtH').textContent=JSON.stringify(J.h,null,2);
    const left=J.p.exp-now();
    $('jwtP').textContent=JSON.stringify(J.p,null,2)+'\n// exp: '+(left<0?'in the PAST ⚠':'valid for '+Math.round(left/60)+' min');
    $('jwtS').textContent='HMACSHA256(\n  header + "." + payload,\n  serverSecret\n)\n= '+J.sig.slice(0,18)+'…';
    $('jwtPBox').classList.toggle('changed',J.changed);
  }
  const CHK=['① Split into header . payload . signature','② Recompute the signature with the server secret','③ Compare it with the signature in the token','④ Check that exp is still in the future','⑤ Build an Authentication from the "roles" claim'];
  const resetChecks=()=>$('jwtChecks').innerHTML=CHK.map((c,i)=>`<div id="ck${i}">${c}</div>`).join('');
  async function fresh(){ J.p={sub:'alice',roles:['USER'],iat:now(),exp:now()+900}; J.sig=await hmac(signing()); J.changed=false; drawJwt(); resetChecks();
    $('jwtMsg').innerHTML='A fresh token was signed with the server\'s secret. Only the server knows that secret.'; }
  $('jwFresh').onclick=fresh;
  $('jwTamper').onclick=()=>{ J.p={...J.p,roles:['ADMIN']}; J.changed=true; drawJwt(); resetChecks();
    $('jwtMsg').innerHTML='You changed the payload to <code>roles: ["ADMIN"]</code>. That is easy, because the payload is only Base64. The <b>signature was not updated</b>, because you don\'t know the server secret. Now press Send.'; };
  $('jwExpire').onclick=async()=>{ J.p={...J.p,iat:now()-3600,exp:now()-60}; J.sig=await hmac(signing()); J.changed=false; drawJwt(); resetChecks();
    $('jwtMsg').innerHTML='This token has a correct signature, but its <code>exp</code> is in the past. Press Send.'; };
  $('jwSend').onclick=async()=>{
    resetChecks(); const expected=await hmac(signing()), sigOk=expected===J.sig, expOk=J.p.exp>now();
    const set=(i,good,txt)=>{const e=$('ck'+i); e.className='on '+(good?'good':'bad'); e.textContent=(good?'✓ ':'✗ ')+txt;};
    const st=[
      [250,()=>set(0,true,CHK[0].slice(2))],
      [800,()=>set(1,true,'Recompute HMAC-SHA256 with the server secret → '+expected.slice(0,14)+'…')],
      [900,()=>set(2,sigOk,sigOk?'The token signature '+J.sig.slice(0,14)+'… matches':'The token signature '+J.sig.slice(0,14)+'… does NOT match, so the payload was changed')]];
    if(!sigOk){ st.push([500,()=>$('jwtMsg').innerHTML='<b style="color:var(--bad)">401 Unauthorized</b>: invalid signature. Changing even one character of the payload breaks the signature, so attackers cannot make themselves admin.']); seq('jw',st); return; }
    st.push([800,()=>set(3,expOk,expOk?'exp is in the future, so the token is still valid':'exp is in the past, so the token is expired')]);
    if(!expOk){ st.push([500,()=>$('jwtMsg').innerHTML='<b style="color:var(--bad)">401 Unauthorized</b>: the token expired. The client must use its <b>refresh token</b> to get a new access token.']); seq('jw',st); return; }
    st.push([800,()=>set(4,true,'Authentication: '+J.p.sub+' · [ROLE_'+J.p.roles[0]+'] → placed in the SecurityContext')]);
    st.push([400,()=>$('jwtMsg').innerHTML='<b style="color:var(--acc)">200 OK</b>: the server checked the token with no DB lookup and no session. That is what "stateless" means.']);
    seq('jw',st);
  };
  fresh();

  /* --- 06 Authorization rules --- */
  const ORD=[
    {n:'✓ Specific → general',r:[['/public/**','permitAll()'],['/api/admin/**','hasRole("ADMIN")'],['/api/**','authenticated()'],['ANY','denyAll()']]},
    {n:'✗ General rule first (bug)',r:[['/public/**','permitAll()'],['/api/**','authenticated()'],['/api/admin/**','hasRole("ADMIN")'],['ANY','denyAll()']]}];
  const PATHS=['/public/home','/api/orders','/api/admin/users','/actuator/env'], ROLES=['anonymous','USER','ADMIN'];
  let ord=0, pi=2, ri=1;
  pills('azOrder',ORD.map(o=>o.n),'i'); pills('azPath',PATHS.map(p=>'📄 '+p),'i'); pills('azRole',['🕶 anonymous','👤 USER','🛡 ADMIN'],'i');
  const ruleTxt=r=>r[0]==='ANY'?`.anyRequest().${r[1]}`:`.requestMatchers("${r[0]}").${r[1]}`;
  const matches=(pat,p)=>pat==='ANY'||p.startsWith(pat.replace('/**','/'));
  function runAz(){
    mark('azOrder','i',ord); mark('azPath','i',pi); mark('azRole','i',ri);
    const R=ORD[ord].r, path=PATHS[pi], role=ROLES[ri];
    $('azRules').innerHTML=R.map((r,i)=>`<div class="rule" id="rl${i}"><span>${i+1}. ${esc(ruleTxt(r))}</span><span class="r"></span></div>`).join('');
    $('azMsg').innerHTML='Checking rules from top to bottom…';
    const hit=R.findIndex(r=>matches(r[0],path)), rule=R[hit][1];
    const ok=rule.startsWith('permit')||(rule.startsWith('auth')&&role!=='anonymous')||(rule.startsWith('hasRole')&&role==='ADMIN');
    const status=ok?'200 OK':role==='anonymous'?'401 Unauthorized':'403 Forbidden';
    const st=[];
    for(let i=0;i<=hit;i++){
      st.push([i?500:300,()=>$('rl'+i).classList.add('chk')]);
      if(i<hit) st.push([450,()=>{const e=$('rl'+i);e.className='rule miss';e.querySelector('.r').textContent='no match → next';}]);
    }
    st.push([500,()=>{
      const e=$('rl'+hit); e.className='rule '+(ok?'hit-ok':'hit-no'); e.querySelector('.r').textContent='MATCH → '+(ok?'allow ✓':'deny ✗');
      for(let j=hit+1;j<R.length;j++){const x=$('rl'+j);x.classList.add('miss');x.querySelector('.r').textContent='never checked';}
      let m=`<b>${status}</b>: <code>${path}</code> as <b>${role}</b>, decided by rule #${hit+1}.`;
      if(ord===1&&path.startsWith('/api/admin')&&role==='USER') m+=' <br><b style="color:var(--bad)">⚠ SECURITY HOLE:</b> <code>/api/**</code> matched first, so the ADMIN rule was never reached and a normal user got admin data.';
      if(path==='/actuator/env') m+=' <br>Ending with <code>anyRequest().denyAll()</code> means any URL you forgot to list is <b>denied by default</b>.';
      $('azMsg').innerHTML=m; }]);
    seq('az',st);
  }
  [['azOrder',v=>ord=v],['azPath',v=>pi=v],['azRole',v=>ri=v]].forEach(([id,f])=>document.querySelectorAll(`#${id} .pill`).forEach(b=>b.onclick=()=>{f(+b.dataset.i);runAz();}));
  $('azRun').onclick=runAz; runAz();

  /* --- 07 CSRF & CORS --- */
  $('csRun').onclick=()=>{ const on=$('csOn').checked; ['csE','csB','csS'].forEach(id=>$(id).className='n');
    seq('cs',[
      [200,()=>{$('csE').classList.add('badn');$('csMsg').innerHTML='You open <b>evil.com</b>. A hidden form auto-submits <code>POST bank.com/transfer?to=hacker&amp;amount=5000</code>.';}],
      [1500,()=>{$('csB').classList.add('on');$('csMsg').innerHTML='Your browser <b>automatically attaches</b> your bank session cookie 🍪, because the request is going to bank.com.';}],
      [1500,()=>{ if(on){$('csS').classList.add('good');$('csMsg').innerHTML='🛡 <b>403 Forbidden</b>: the request has no valid CSRF token. evil.com cannot read bank.com pages, so it can never know the token.';}
                  else {$('csS').classList.add('badn');$('csMsg').innerHTML='💸 <b>Transfer done!</b> The server saw a valid session cookie and trusted the request. The attack succeeded.';} }]]); };
  $('coRun').onclick=()=>{ const on=$('coOn').checked; ['coA','coB','coS'].forEach(id=>$(id).className='n');
    seq('co',[
      [200,()=>{$('coA').classList.add('on');$('coMsg').innerHTML='Your app on <b>localhost:3000</b> calls <code>fetch("http://localhost:8080/api/orders")</code>. A different port means a <b>different origin</b>.';}],
      [1500,()=>{$('coB').classList.add('on');$('coMsg').innerHTML='The browser first sends a <b>preflight</b> request: <code>OPTIONS /api/orders</code> with <code>Origin: http://localhost:3000</code>.';}],
      [1500,()=>{$('coS').classList.add(on?'good':'on');$('coMsg').innerHTML=on?'The server replies <code>Access-Control-Allow-Origin: http://localhost:3000</code>.':'The server replies <b>without</b> any CORS headers.';}],
      [1500,()=>{ $('coB').className='n '+(on?'good':'badn');
        $('coMsg').innerHTML=on?'✓ The browser sends the real GET and passes the JSON to your JavaScript.':'✗ The browser <b>blocks</b> it with "…has been blocked by CORS policy". The server is fine; the <b>browser</b> refused to show you the response.'; }]]); };

  /* --- 08 Passwords --- */
  async function sha(s){
    if(window.crypto&&crypto.subtle){ const d=await crypto.subtle.digest('SHA-256',TE.encode(s)); return [...new Uint8Array(d)].map(b=>b.toString(16).padStart(2,'0')).join(''); }
    return (fnv(s)+fnv(s+'1')+fnv(s+'2')+fnv(s+'3')).repeat(2);
  }
  const salt=()=>{const a=new Uint8Array(16);crypto.getRandomValues(a);return b64u(a).slice(0,22);};
  let pwN=0;
  async function hashPw(){
    const pw=$('pwIn').value||'secret123', s=salt(); pwN++;
    const set=(id,v)=>{const e=$(id);e.textContent=v;e.classList.remove('flash');void e.offsetWidth;e.classList.add('flash');};
    set('pw1',pw); set('pw2',await sha(pw)); set('pw3','$demo$10$'+s+(await sha(s+pw)).slice(0,31));
    $('pwMsg').innerHTML=`Hashed ${pwN}×. The unsalted SHA-256 is <b>identical every time</b>, so two users with the same password share one hash and a precomputed table cracks them both. The salted value <b>changes every time</b>, yet <code>matches()</code> still works because the salt is stored inside the hash string.`;
  }
  $('pwGo').onclick=hashPw; $('pwIn').onkeydown=e=>{if(e.key==='Enter')hashPw();}; hashPw();

  /* --- 10 Quiz --- */
  const Q=[
    {q:'A logged-in user calls an endpoint that needs a role they don\'t have. What status do they get?',o:['401 Unauthorized','403 Forbidden','404 Not Found','500'],a:1,w:'They are authenticated but not authorized, which is 403. A 401 means the server doesn\'t know who you are.'},
    {q:'Which component turns an AccessDeniedException into a 403 (or into a 401 for anonymous users)?',o:['AuthorizationFilter','ExceptionTranslationFilter','DispatcherServlet','CsrfFilter'],a:1,w:'AuthorizationFilter throws the exception, and ExceptionTranslationFilter (which sits before it) catches it and decides between the EntryPoint (401) and the AccessDeniedHandler (403).'},
    {q:'Where is the current user stored while a request is being processed?',o:['In the HTTP response','In SecurityContextHolder, on a ThreadLocal by default','In a static field of the controller'],a:1,w:'That is why the context does not follow you into a new thread or @Async method unless you propagate it.'},
    {q:'The rules are .requestMatchers("/api/**").authenticated() and then .requestMatchers("/api/admin/**").hasRole("ADMIN"). A USER calls /api/admin/x. What happens?',o:['403','200, a security hole','The app fails at startup'],a:1,w:'The first match wins. /api/** matches first, so the ADMIN rule is never evaluated.'},
    {q:'UserDetails is built with .authorities("ADMIN") (no prefix), and the rule is hasRole("ADMIN"). What is the result?',o:['Access granted','403, because hasRole looks for ROLE_ADMIN','Startup error'],a:1,w:'hasRole adds the ROLE_ prefix. Either build the user with .roles("ADMIN") or check with hasAuthority("ADMIN").'},
    {q:'Who can read the claims inside a signed JWT (JWS)?',o:['Only the server','Anyone who has the token, since it is just Base64','Nobody, since it is encrypted'],a:1,w:'Signing prevents tampering, not reading. Never put secrets in the payload.'},
    {q:'An attacker edits "roles":["USER"] to ["ADMIN"] in an HS256 JWT. What happens?',o:['They become an admin','The signature check fails, so the response is 401','The server re-signs the token'],a:1,w:'The signature covers the header and payload. Without the secret, the attacker cannot produce a valid signature.'},
    {q:'When is it reasonably safe to disable CSRF protection?',o:['Always, because it is outdated','For a stateless API that authenticates with an Authorization header and does not use cookies','For any form-login app'],a:1,w:'CSRF abuses credentials that the browser sends automatically, like cookies. Headers are never sent automatically.'},
    {q:'An API call fails in the browser with a CORS error but works in Postman. Why?',o:['Postman uses a different port','CORS is enforced by browsers. The server must send Access-Control-Allow-Origin.','The JWT expired'],a:1,w:'CORS is a browser protection, not server access control. Configure a CorsConfigurationSource and enable http.cors().'},
    {q:'Why does Spring answer "Bad credentials" even when the username doesn\'t exist?',o:['It\'s a bug','To prevent username enumeration','For performance'],a:1,w:'Telling users apart from typos would let attackers discover which accounts exist.'},
    {q:'BCrypt-hashing the same password twice gives two different strings. How does matches() still work?',o:['It decrypts the hash','The salt is embedded in the hash string and reused','It ignores the salt'],a:1,w:'Hashing is one-way. matches() re-hashes the input with the stored salt and compares the results.'},
    {q:'@PreAuthorize("hasRole(\'ADMIN\')") has no effect. What is the most likely cause?',o:['A typo in the role','@EnableMethodSecurity is missing, or the method is called via this.','The JWT is too long'],a:1,w:'Method security is proxy-based, just like @Transactional, so it needs to be enabled and the call must go through the proxy.'},
    {q:'What is the main drawback of plain JWTs compared with server sessions?',o:['They are slower to verify','They are hard to revoke before they expire','They can\'t hold roles'],a:1,w:'Use short-lived access tokens plus refresh tokens, or keep a denylist.'}];
  quiz(Q,'quiz');
}


