import {defineConfig} from 'vite'

const base='/fun-fart-flyer/'
const manifest={
  name:'Fun Fart Flyer',short_name:'Fart Flyer',id:base,
  start_url:base,scope:base,display:'standalone',orientation:'portrait',
  theme_color:'#45bbff',background_color:'#45bbff',
  icons:[192,512].map(n=>({src:base+'icon-'+n+'.png',sizes:n+'x'+n,type:'image/png',purpose:'any maskable'}))
}
export default defineConfig(async ({mode})=>{
  if(mode==='test') return {base}
  if(mode==='portable'){
    const {portable}=await import('./scripts/portable.mjs')
    return {base,plugins:[portable(manifest)]}
  }
  const {VitePWA}=await import('vite-plugin-pwa')
  return {base,plugins:[VitePWA({
    base,scope:base,manifest,registerType:'prompt',injectRegister:false,
    workbox:{navigateFallback:base+'index.html',cleanupOutdatedCaches:true,
      globPatterns:['**/*.{js,css,html,png,webmanifest}']}
  })]}
})
