import"./modulepreload-polyfill-B5Qt9EMX.js";document.getElementById("year").innerText=new Date().getFullYear();async function o(){try{const i=await fetch("./site_content.json");if(i.ok){const e=await i.json();if(e.logoUrl){const t=document.getElementById("site-logo");t.src=e.logoUrl,t.classList.remove("hidden")}e.heroTitle&&(document.getElementById("site-title").innerText=e.heroTitle)}const r=await fetch("./social_links.json"),n=document.getElementById("links-container");if(r.ok){const e=await r.json();e.length>0?n.innerHTML=e.map(t=>`
                            <a href="${t.url}" target="_blank" rel="noopener noreferrer" class="link-card w-full flex items-center p-5 rounded-lg group">
                                <div class="relative z-10 w-12 h-12 flex items-center justify-center shrink-0">
                                    ${t.iconBase64?`<img src="${t.iconBase64}" class="max-w-full max-h-full object-contain filter group-hover:brightness-125 transition-all">`:'<div class="w-2 h-2 bg-white/50 rounded-full group-hover:bg-space-cyan"></div>'}
                                </div>
                                <div class="relative z-10 flex-grow text-center pr-12">
                                    <span class="font-display font-semibold text-sm md:text-lg tracking-widest uppercase text-white group-hover:text-white transition-colors">${t.title}</span>
                                </div>
                            </a>
                        `).join(""):n.innerHTML='<p class="font-mono text-xs text-white/40 text-center py-10 uppercase tracking-widest">No links established yet.</p>'}else n.innerHTML='<p class="font-mono text-xs text-red-400 text-center py-10 uppercase tracking-widest">Connection Error.</p>'}catch(s){console.error("Connect page error:",s)}}o();
