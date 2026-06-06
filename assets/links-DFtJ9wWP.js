import"./modulepreload-polyfill-B5Qt9EMX.js";document.getElementById("year").innerText=new Date().getFullYear();function o(e){return e&&(e.startsWith("/")&&!e.startsWith("//")?"."+e:e)}async function a(){try{const i=await fetch("./site_content.json");if(i.ok){const t=await i.json();if(t.logoUrl){const n=document.getElementById("site-logo");n.src=o(t.logoUrl),n.classList.remove("hidden")}t.heroTitle&&(document.getElementById("site-title").innerText=t.heroTitle)}const r=await fetch("./social_links.json"),s=document.getElementById("links-container");if(r.ok){const t=await r.json();t.length>0?s.innerHTML=t.map(n=>`
                            <a href="${n.url}" target="_blank" rel="noopener noreferrer" class="link-card w-full flex items-center p-5 rounded-lg group">
                                <div class="relative z-10 w-12 h-12 flex items-center justify-center shrink-0">
                                    ${n.iconBase64?`<img src="${n.iconBase64}" class="max-w-full max-h-full object-contain filter group-hover:brightness-125 transition-all">`:'<div class="w-2 h-2 bg-white/50 rounded-full group-hover:bg-space-cyan"></div>'}
                                </div>
                                <div class="relative z-10 flex-grow text-center pr-12">
                                    <span class="font-display font-semibold text-sm md:text-lg tracking-widest uppercase text-white group-hover:text-white transition-colors">${n.title}</span>
                                </div>
                            </a>
                        `).join(""):s.innerHTML='<p class="font-mono text-xs text-white/40 text-center py-10 uppercase tracking-widest">No links established yet.</p>'}else s.innerHTML='<p class="font-mono text-xs text-red-400 text-center py-10 uppercase tracking-widest">Connection Error.</p>'}catch(e){console.error("Connect page error:",e)}}a();
