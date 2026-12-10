// Runs before the page paints: picks light or dark, moves old addresses to the main domain,
// and opens the right section when the page is one of the separate section pages.
(function(){
var d=document.documentElement,t=null,m;
function read(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}}
t=read('pd-theme');
d.dataset.theme=t==='dark'||t==='light'?t:(window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');
if(read('pd-lite'))d.dataset.lite='1';
m=read('pd-size');if(m>=-1&&m<=2)d.dataset.size=String(m|0);
// Start loading the weather art for Today straight away (it is the largest picture on the first screen).
if(!location.hash||/^#(today|home)?$/.test(location.hash)){var hr=new Date(Date.now()+234e5).getUTCHours(),l=document.createElement('link');l.rel='preload';l.as='image';l.fetchPriority='high';
  l.href='img/'+(hr>=5&&hr<11?'bg-morning':hr>=11&&hr<17?'weather-bg-afternoon':'weather-bg-night')+'.webp';document.head.appendChild(l)}
if(location.hostname==='thomaszaw.github.io'){location.replace('https://parabaikdaily.com/'+location.hash);return}
m=document.querySelector('meta[name="pd-view"]');
if(m){
  if(!location.hash)history.replaceState(null,'','#'+m.content);
  document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href^="#"]');if(a){e.preventDefault();location.hash=a.getAttribute('href')}});
}
})();
