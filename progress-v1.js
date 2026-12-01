(function(){
'use strict';
const key='microscope-like-a-pro:progress:v1', id=document.currentScript.dataset.activity, max=6;
let memory={}, storageOK=true, attached=false;
function read(){try{const s=JSON.parse(localStorage.getItem(key)||'{}');return s&&typeof s==='object'&&!Array.isArray(s)?s:{};}catch(e){storageOK=false;return memory;}}
function save(s){memory=s;try{localStorage.setItem(key,JSON.stringify(s));storageOK=true;}catch(e){storageOK=false;}render();}
function render(){const el=document.getElementById('pilot-progress');if(!el)return;const a=read()[id]||{};el.textContent=(id==='1'?'Explore: '+(a.hotspots||[]).length+'/6 opened':'Recall: best '+(a.best??'—')+'/6; latest '+(a.latest??'—')+'/6; attempts '+(a.attempts||0))+' — '+(a.completed?'Completed':a.started?'In progress':'Not started')+(storageOK?'':' | Storage unavailable; progress may not persist.');}
function update(fn){const s=read();s[id]=fn(s[id]||{});save(s);}
function attach(){if(attached||!window.H5P||!H5P.externalDispatcher)return;attached=true;if(id==='2')H5P.externalDispatcher.on('xAPI',function(e){const st=e.data&&e.data.statement||{},r=st.result||{},sc=r.score||{};if(!st.verb||st.verb.id.split('/').pop()!=='answered'||r.completion!==true||sc.max!==max||!Number.isFinite(sc.raw)||sc.raw<0||sc.raw>max)return;update(a=>{const best=Math.max(a.best??0,sc.raw);return {...a,started:true,best,latest:sc.raw,attempts:(a.attempts||0)+1,completed:best===max};});});}
attach();
document.addEventListener('DOMContentLoaded',function(){attach();render();if(id==='1')document.addEventListener('click',function(e){const h=e.target.closest('.h5p-image-hotspot');if(!h)return;const root=h.closest('.h5p-image-hotspots-container');if(!root)return;const nodes=Array.from(root.querySelectorAll('.h5p-image-hotspot'));if(nodes.length!==max)return;const index=nodes.indexOf(h);if(index<0)return;const stable='3227342057:'+index;update(a=>{const hotspots=Array.from(new Set([...(a.hotspots||[]),stable]));return {...a,started:true,hotspots,completed:hotspots.length===max};});},true);document.getElementById('pilot-reset').addEventListener('click',function(){if(!confirm('Reset all Microscope Like a Pro progress on this browser? This cannot be undone.'))return;try{localStorage.removeItem(key);memory={};location.reload();}catch(e){storageOK=false;render();}});});
window.addEventListener('storage',render);
})();