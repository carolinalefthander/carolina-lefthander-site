// Counts visits: where people came from, how far they got and which buttons they used. No names, and nothing anyone types.
// The same file is on baseballreeliq.com, carolinalefthander.com and baseballdataiq.com. Change all three together,
// and keep the names here matched to SITES in the spreadsheet's script. The Diamond Athletics pages have their own.
// The live Lumina page counts in the WB Surf Camp tab: opening it shows as "See Today's Forecast", its morning video as "Video forecast".
// Open any page once with ?me=mark on a device to label that device's visits to that site as Mark's.
(()=>{const API='https://script.google.com/macros/s/AKfycbwkmowhQvsHnJLPvvk_MX4_tPj5oowBasqgWM0CfDszmyCjJ1buLVQLHwO4l5N_jvou/exec';
const host=location.hostname.replace(/^www\./,''),lumina=/^\/lumina/.test(location.pathname),wb=lumina?['','forecast']:location.pathname.match(/^\/wb-surf-camp\/([a-z-]+)/);
const site=host=='baseballreeliq.com'?(wb?'wb':'reel'):{'carolinalefthander.com':'cl','baseballdataiq.com':'data'}[host];
const u=navigator.userAgent;if(!site||navigator.webdriver||/bot|crawl|spider|externalhit|preview|lighthouse/i.test(u))return;
const get=(s,k)=>{try{return s().getItem(k)}catch{}},set=(s,k,v)=>{try{s().setItem(k,v)}catch{}},L=()=>localStorage,T=()=>sessionStorage;
const id=()=>[...crypto.getRandomValues(new Uint8Array(8))].map(b=>b.toString(16).padStart(2,'0')).join('');
const q=new URLSearchParams(location.search),me={mark:'Mark',test:'Test'}[(q.get('me')||'').toLowerCase()];
if(me){set(L,'da-who',me);q.delete('me');history.replaceState(null,'',location.pathname+(q+''&&'?'+q)+location.hash)}
let device=get(L,'da-device');if(!device)set(L,'da-device',device=id());
const kind=/iPhone|iPod/.test(u)?'iPhone':/iPad/.test(u)||/Macintosh/.test(u)&&navigator.maxTouchPoints>1?'iPad':/Android/.test(u)?/Mobile/.test(u)?'Android phone':'Android tablet':'Computer';
const from=()=>{let h='';try{h=new URL(document.referrer).hostname}catch{}
 if(/Instagram/.test(u)||/instagram\.com$/.test(h))return'instagram';if(/FBAN|FBAV/.test(u)||/(facebook|fb)\.com$/.test(h)||q.has('fbclid'))return'facebook';
 if(/(^|\.)google\.|bing\.com$|duckduckgo\.com$|search\.yahoo\.com$/.test(h))return/mail/.test(h)?'email':'search';if(/mail\./.test(h))return'email';if(/stripe\.com$/.test(h))return'stripe';
 if(/(^|\.)(baseballreeliq|carolinalefthander|baseballdataiq)\.com$/.test(h))return h.replace(/^www\./,'')==host?'direct':'ours';return h?'other':'direct'};
const KEY='visit-'+site,GAP=18e5;let v,sent='',timer,n=0,live=Date.now();
// A visit ends after 30 minutes away. Coming back later starts a new one.
const begin=()=>{try{v=JSON.parse(get(T,KEY))}catch{}
 if(!v||Date.now()-v.at>GAP){v={id:id(),site,from:from(),again:!!get(L,KEY),seconds:0,far:-1,taps:[],watched:{},at:Date.now()};set(L,KEY,'1')}
 if(lumina&&!v.taps.includes('forecast'))v.taps.push('forecast');
 Object.assign(v,{device,kind,who:get(L,'da-who')||''})};
const keep=()=>{v.at=Date.now();set(T,KEY,JSON.stringify(v))};
const send=()=>{clearTimeout(timer);timer=0;keep();const{at,...x}=v,b=JSON.stringify({site:x});if(b==sent)return;sent=b;
 if(!(navigator.sendBeacon&&navigator.sendBeacon(API,b)))fetch(API,{method:'POST',mode:'no-cors',keepalive:true,body:b}).catch(()=>{})};
const soon=()=>{keep();timer=timer||setTimeout(send,4000)};
begin();
const PLACES={reel:['.hero','#grow','#examples','#pricing','#train','#data','#ask','#how','#order','.faqs','footer'],data:['#hero','#services','#demo','#margin','#deliverables','#confidence','#contact','footer'],cl:['.hero','.why','.sea','.reel','.order','.work','.auto','.bye','footer'],wb:[]}[site];
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const i=PLACES.findIndex(p=>e.target.matches(p));if(i>v.far){v.far=i;soon()}}),{rootMargin:'0px 0px -25% 0px'});
PLACES.forEach((p,i)=>{const el=document.querySelector(p);if(!el)return;if(i==PLACES.length-1)new IntersectionObserver(([e])=>{if(e.isIntersecting&&v.far<i){v.far=i;soon()}}).observe(el);else io.observe(el)});
const tap=k=>{if(!k||v.taps.includes(k))return;v.taps.push(k);send()};
const which=t=>{const a=t.closest('a,button'),h=a&&a.getAttribute('href')||'';
 if(site=='reel'){if(a){if(a.dataset.pay)return a.dataset.pay;if(a.id=='formBtn')return'form'}if(!/^(mailto|https?):/.test(h)&&t.closest('#row .vid,#stage,.vtog'))return'video'}
 if(site=='data'&&a){const r=h.match(/reports\/([a-z]+)-/);if(r)return r[1];if(a.dataset.mode=='data')return'lineup'}
 if(site=='cl'&&a){if(a.id=='sw')return'lineup';if(/lineup$/.test(h))return'stats';if(/facility$/.test(h))return'facility'}
 return/^mailto:/.test(h)?'email':/instagram\.com/.test(h)?'instagram':/baseballreeliq\.com/.test(h)?'toreel':/baseballdataiq\.com/.test(h)?'todata':/wblivesurf\.com/.test(h)?'towblive':/github\.io\/wbsurf|\/lumina/.test(h)?'forecast':/carolinalefthander\.com/.test(h)?'tocl':''};
document.addEventListener('click',e=>{live=Date.now();if(e.target.closest)tap(which(e.target))},true);
if(site=='data')document.addEventListener('submit',()=>tap('contact'),true);
const film=wb&&document.querySelector(lumina?'#video video':'#v');
if(film)film.addEventListener('timeupdate',()=>{const k=wb[1],was=v.watched[k]||0,p=film.duration?Math.min(100,Math.ceil(100*film.currentTime/film.duration)):0;if(p>was){v.watched[k]=p;if(!was||p>=100||p>>2>was>>2&&p%25<4)soon()}});
// Only time with the page in front and someone using it counts.
for(const x of['scroll','input','keydown','touchstart'])addEventListener(x,()=>live=Date.now(),{passive:true,capture:true});
setInterval(()=>{if(document.hidden||Date.now()-live>120000&&!(film&&!film.paused))return;v.seconds+=5;keep();if(++n%12==0)send()},5000);
document.addEventListener('visibilitychange',()=>{if(document.hidden)send();else{live=Date.now();if(Date.now()-v.at>GAP){begin();v.far=0;soon()}}});addEventListener('pagehide',send);
soon()})();
