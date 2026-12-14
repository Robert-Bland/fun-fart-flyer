// Standalone export and alternative local preview when Workbox is unavailable.
import {readFileSync,writeFileSync,readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
export function portable(manifest){
  return {
    name:'portable-export',
    transformIndexHtml(html){
      return html.replace('</head>','<link rel="manifest" href="'+manifest.scope+'manifest.webmanifest"></head>')
    },
    closeBundle(){
      const read=path=>readFileSync('dist/'+path,'utf8')
      const write=(path,data)=>writeFileSync('dist/'+path,data)
      write('manifest.webmanifest',JSON.stringify(manifest))
      const files=['index.html','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png',
        ...readdirSync('dist/assets').map(name=>'assets/'+name)]
      const hash=createHash('sha256')
      for(const file of files) hash.update(readFileSync('dist/'+file))
      const version=hash.digest('hex').slice(0,16)
      write('sw.js',`
const cache='fff-portable-${version}'
self.addEventListener('install',e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(${JSON.stringify(files)}))))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('fff-portable-')&&k!==cache).map(k=>caches.delete(k))))))
self.addEventListener('message',e=>{if(e.data?.type==='SKIP_WAITING') self.skipWaiting()})
self.addEventListener('fetch',e=>{
  if(!e.request.url.startsWith(self.registration.scope))return
  e.respondWith(caches.open(cache).then(async c=>(await c.match(e.request.mode==='navigate'?'index.html':e.request))||fetch(e.request)))
})`)
      const js=read(files.find(f=>f.endsWith('.js')))
      const css=read(files.find(f=>f.endsWith('.css')))
      const html=read('index.html').replace(/<link [^>]*>/g,'')
        .replace(/<script [^>]*><\/script>/,'')
        .replace('</head>',()=>'<style>'+css+'</style></head>')
        .replace('</body>',()=>'<script type="module">'+js.replaceAll('</script','<\\/script')+'</script></body>')
      write('Fun-Fart-Flyer.html',html)
    }
  }
}
