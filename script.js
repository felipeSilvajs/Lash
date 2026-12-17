// Cole aqui o link do App da Web (veja LEIA-ME.txt)
const API="https://docs.google.com/spreadsheets/d/1rDCAYZutmK88Jvesnj5WoZ0hjZ8CnY4xciPGo_w8vnc/edit?gid=1614465658#gid=1614465658";
// EDITE AQUI: número do studio (11978298772), serviços e horários
const WHATS="5511978298772";
const S=[["Extensão de cílios fio a fio",150,120],["Volume russo",200,150],["Manutenção de cílios",90,60],["Manicure",40,45],["Pedicure",45,45],["Alongamento em gel",160,150]];
const H=["09:00","10:30","13:00","14:30","16:00","17:30"];
const $=i=>document.getElementById(i);let dia,hora;
S.forEach((s,i)=>$("serv").insertAdjacentHTML("beforeend",`<label class="s"><input type="checkbox" value="${i}"><span>${s[0]}<small>${s[2]} min</small></span><b>R$ ${s[1]}</b></label>`));
function botoes(el,lista,f){el.innerHTML="";lista.forEach(([t,v,off])=>{const b=document.createElement("button");b.type="button";b.textContent=t;b.disabled=!!off;if(off)b.style.opacity=.35;b.setAttribute("aria-pressed","false");b.onclick=()=>{[...el.children].forEach(c=>c.setAttribute("aria-pressed",c===b));f(v);resumo()};el.append(b)})}
let ocupados=null,enviando=false;
const min=h=>{const[a,b]=h.split(":");return a*60+ +b};
const iso=d=>[d.getFullYear(),d.getMonth()+1,d.getDate()].map(v=>String(v).padStart(2,"0")).join("-");
function livre(d,h){const n=new Date(),t=new Date(d);t.setHours(0,min(h),0,0);if(t<=n||!ocupados)return false;
const i=min(h),f=i+(sel().reduce((a,s)=>a+s[2],0)||1);return !ocupados.some(o=>o.data===iso(d)&&i<o.fim&&f>o.inicio)}
function horarios(d){if(hora&&!(d&&livre(d,hora)))hora=null;
botoes($("horas"),H.map(h=>[h,h,!d||!livre(d,h)]),v=>hora=v);
[...$("horas").children].forEach(b=>b.setAttribute("aria-pressed",b.textContent===hora))}
async function carregar(){try{const r=await(await fetch(API)).json();if(!r.ok)throw 0;ocupados=r.ocupados;horarios(dia)}
catch(e){ocupados=null;horarios(dia);$("msg").textContent="Não foi possível carregar a agenda. Recarregue a página."}}
const D=[];for(let i=0;D.length<12;i++){const d=new Date();d.setDate(d.getDate()+i);if(d.getDay()>0)D.push([d.toLocaleDateString("pt-BR",{weekday:"short",day:"2-digit",month:"2-digit"}).replace(".,",""),d])}
botoes($("dias"),D,v=>{dia=v;horarios(v)});horarios();carregar();
const sel=()=>[...document.querySelectorAll("#serv :checked")].map(c=>S[c.value]);
function resumo(){const x=sel();$("res").textContent=x.length?`Total: R$ ${x.reduce((a,s)=>a+s[1],0)}, cerca de ${x.reduce((a,s)=>a+s[2],0)} min`:""}
$("serv").onchange=()=>{resumo();horarios(dia)};
$("env").onclick=async()=>{if(enviando)return;const x=sel(),n=$("nome").value.trim(),t=$("tel").value.replace(/\D/g,"");
const falta=!x.length?"um serviço":!dia?"o dia":!hora?"o horário":!n?"seu nome":t.length<10?"seu WhatsApp com DDD":"";
if(falta){$("msg").textContent="Falta informar "+falta+".";return}
enviando=true;$("msg").textContent="Reservando...";
try{const r=await(await fetch(API,{method:"POST",body:JSON.stringify({nome:n,tel:t,data:iso(dia),hora,servicos:x.map(s=>s[0])})})).json();
if(!r.ok){$("msg").textContent=r.erro;await carregar();return}
const url=`https://wa.me/${WHATS}?text=`+encodeURIComponent(`Olá! Sou ${n} e reservei: ${x.map(s=>s[0]).join(", ")} em ${dia.toLocaleDateString("pt-BR")} às ${hora}.`);
$("msg").innerHTML=`Horário reservado. <a href="${url}" target="_blank" rel="noopener">Avisar no WhatsApp</a>`;await carregar()}
catch(e){$("msg").textContent="Não foi possível confirmar. Fale com o studio antes de tentar de novo."}
finally{enviando=false}};
