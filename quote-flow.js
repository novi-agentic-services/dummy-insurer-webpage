const config = window.QUOTE_CONFIG;
let step=0; const state={};
const stepsEl=[...document.querySelectorAll('.step')];
const nextBtn=document.getElementById('nextBtn');
const backBtn=document.getElementById('backBtn');
const prog=document.getElementById('progress');
const stepText=document.getElementById('stepText');
const title=document.getElementById('flowTitle');
const icon=document.getElementById('flowIcon');
const subtitle=document.getElementById('flowSubtitle');

title.textContent=config.label; icon.textContent=config.icon; subtitle.textContent=config.subtitle;

function fieldHtml(f){
 const v=state[f.name]||'';
 if(f.type==='select') return `<label>${f.label}<select name="${f.name}" ${f.required?'required':''}><option value="">Select</option>${f.options.map(o=>`<option ${v===o?'selected':''}>${o}</option>`).join('')}</select></label>`;
 if(f.type==='textarea') return `<label>${f.label}<textarea name="${f.name}" ${f.required?'required':''} placeholder="${f.placeholder||''}">${v}</textarea></label>`;
 return `<label>${f.label}<input type="${f.type||'text'}" name="${f.name}" value="${v}" placeholder="${f.placeholder||''}" ${f.required?'required':''}></label>`;
}
function save(){ stepsEl[step].querySelectorAll('input,select,textarea').forEach(el=>state[el.name]=el.value); }
function valid(){ const els=[...stepsEl[step].querySelectorAll('input,select,textarea')]; for(const e of els){if(!e.checkValidity()){e.reportValidity(); return false;}} return true; }
function estimate(){ let base=config.basePremium||500; Object.values(state).forEach(v=>{const n=Number(v); if(!Number.isNaN(n)&&n>0) base+=Math.min(300,Math.floor(n/120));}); return base; }
function render(){
 config.steps.forEach((s,i)=>{
  const el=stepsEl[i]; el.classList.toggle('active', i===step);
  if(s.summary){
   const rows=Object.entries(state).map(([k,v])=>`<tr><td>${k}</td><td>${v||'-'}</td></tr>`).join('');
   el.innerHTML=`<h2>${s.title}</h2><div class="summary"><table><tbody>${rows||'<tr><td colspan="2">No answers captured yet.</td></tr>'}</tbody></table><p class="est">Estimated monthly premium: <strong>R ${estimate().toLocaleString()}</strong></p><p>This is a detailed demo quote and not a binding premium.</p></div>`;
  }else{
   el.innerHTML=`<h2>${s.title}</h2><div class="grid">${s.fields.map(fieldHtml).join('')}</div>`;
  }
 });
 backBtn.disabled=step===0;
 nextBtn.textContent=step===config.steps.length-1?'Submit Quote':'Next';
 prog.style.width=`${((step+1)/config.steps.length)*100}%`;
 stepText.textContent=`Step ${step+1} of ${config.steps.length}`;
}
nextBtn.onclick=()=>{ if(step<config.steps.length-1){ if(!valid()) return; save(); step++; render(); } else { save(); alert(`${config.label} submitted. A BlueInsurance advisor will contact you soon.`); step=0; render(); }};
backBtn.onclick=()=>{ if(step===0) return; save(); step--; render(); };
render();
