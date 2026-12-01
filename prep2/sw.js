var V='quiz-p2-v1';
var FILES=["./", "./index.html", "./manifest.json", "./icon-192.png", "./icon-512.png", "./lesson-01.html", "./lesson-02.html", "./lesson-03.html", "./lesson-04.html", "./lesson-05.html", "./lesson-06.html", "./lesson-07.html", "./lesson-08.html", "./lesson-09.html", "./lesson-10.html", "./lesson-11.html", "./lesson-12.html", "./lesson-13.html", "./lesson-14.html", "./lesson-15.html", "./lesson-16.html", "./lesson-17.html"];
self.addEventListener('install',function(e){e.waitUntil(caches.open(V).then(function(c){return c.addAll(FILES)}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x!==V&&x.indexOf('quiz-p2-')===0}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){if(e.request.method!=='GET')return;
 e.respondWith(fetch(e.request).then(function(r){var c=r.clone();caches.open(V).then(function(ch){ch.put(e.request,c)});return r}).catch(function(){return caches.match(e.request).then(function(m){return m||caches.match('./index.html')})}))});
