var C='gb-v1';
var LIBS=['https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js','https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js','https://www.gstatic.com/firebasejs/10.14.1/firebase-auth-compat.js','https://www.gstatic.com/firebasejs/10.14.1/firebase-database-compat.js'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(C).then(function(c){return Promise.all(LIBS.map(function(u){return fetch(u,{mode:'no-cors'}).then(function(r){return c.put(u,r)}).catch(function(){})}))}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim())});
self.addEventListener('fetch',function(e){
 var r=e.request,u=new URL(r.url);
 if(r.method!=='GET')return;
 if(LIBS.indexOf(r.url)>=0){e.respondWith(caches.match(r.url).then(function(m){return m||fetch(r).then(function(x){var y=x.clone();caches.open(C).then(function(c){c.put(r.url,y)});return x})}));return}
 if(u.origin===location.origin&&r.mode==='navigate'){
  var key=u.origin+u.pathname;
  e.respondWith(new Promise(function(res){
   var done=false;
   var t=setTimeout(function(){caches.match(key).then(function(m){if(m&&!done){done=true;res(m)}})},4000);
   fetch(r).then(function(x){clearTimeout(t);var y=x.clone();caches.open(C).then(function(c){c.put(key,y)});if(!done){done=true;res(x)}}).catch(function(){clearTimeout(t);caches.match(key).then(function(m){if(!done){done=true;res(m||Response.error())}})});
  }));
 }
});
