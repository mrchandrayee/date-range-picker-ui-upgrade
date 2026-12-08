const MONTHS=["January","February","March","April","May","June","July","August","September","October","November","December"];
const WEEKDAYS=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const makeDate=(y,m,d)=>new Date(y,m,d,12,0,0);
const dateKey=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const parseKey=s=>{const [y,m,d]=s.split("-").map(Number);return makeDate(y,m-1,d);};
const addDays=(d,n)=>makeDate(d.getFullYear(),d.getMonth(),d.getDate()+n);
const fmt=d=>d?d.toLocaleDateString("en-US",{month:"short",day:"2-digit",year:"numeric"}):"—";
const dayDiff=(a,b)=>Math.round((makeDate(b.getFullYear(),b.getMonth(),b.getDate())-makeDate(a.getFullYear(),a.getMonth(),a.getDate()))/86400000)+1;
const initialMonth=makeDate(2026,7,1);
const states={
 basic:{month:new Date(initialMonth),start:makeDate(2026,7,10),end:makeDate(2026,7,21),pending:false},
 premium:{month:new Date(initialMonth),start:makeDate(2026,7,4),end:makeDate(2026,7,10),pending:false}
};
const toast=document.getElementById("toast");let toastTimer;
function notify(msg){toast.textContent=msg;toast.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove("show"),1900);}
function inRange(d,s){return s.start&&s.end&&d>=s.start&&d<=s.end;}
function renderCalendar(kind){
 const s=states[kind], y=s.month.getFullYear(),m=s.month.getMonth();
 const first=makeDate(y,m,1), start=addDays(first,-first.getDay());
 const grid=document.getElementById(`${kind}-calendar`);
 let html=WEEKDAYS.map(w=>`<div class="weekday">${w}</div>`).join("");
 for(let i=0;i<42;i++){
   const d=addDays(start,i), key=dateKey(d), current=d.getMonth()===m;
   const isStart=s.start&&key===dateKey(s.start),isEnd=s.end&&key===dateKey(s.end);
   const selected=inRange(d,s);
   const cls=["day",!current?"muted-day":"",selected?"in-range":"",isStart?"range-start":"",isEnd?"range-end":""].filter(Boolean).join(" ");
   html+=`<button class="${cls}" data-date="${key}" ${current?"":"disabled"} aria-label="${fmt(d)}" aria-pressed="${selected}">${d.getDate()}</button>`;
 }
 grid.innerHTML=html;
 document.getElementById(`${kind}-year`).textContent=y;
 const monthSelect=document.getElementById(`${kind}-month`);
 if(!monthSelect.options.length)monthSelect.innerHTML=MONTHS.map((name,i)=>`<option value="${i}">${name}</option>`).join("");
 monthSelect.value=m;
 document.getElementById(`${kind}-start`).textContent=fmt(s.start);
 document.getElementById(`${kind}-end`).textContent=fmt(s.end);
 document.getElementById(`${kind}-duration`).textContent=s.start&&s.end?`${dayDiff(s.start,s.end)} Days`:"—";
}
function chooseDate(kind,date){
 const s=states[kind];
 if(!s.start||s.end||date<s.start){s.start=date;s.end=null;}
 else{s.end=date;if(s.end<s.start)[s.start,s.end]=[s.end,s.start];}
 renderCalendar(kind);
}
["basic","premium"].forEach(kind=>{
 document.getElementById(`${kind}-calendar`).addEventListener("click",e=>{
  const btn=e.target.closest("[data-date]");if(btn)chooseDate(kind,parseKey(btn.dataset.date));
 });
 document.getElementById(`${kind}-month`).addEventListener("change",e=>{
  states[kind].month.setMonth(Number(e.target.value));renderCalendar(kind);
 });
});
document.querySelectorAll("[data-nav]").forEach(btn=>btn.addEventListener("click",()=>{
 const [kind,step]=btn.dataset.nav.split(":");states[kind].month.setMonth(states[kind].month.getMonth()+Number(step));renderCalendar(kind);
}));
function setPreset(name){
 const now=new Date(),today=makeDate(now.getFullYear(),now.getMonth(),now.getDate()),s=states.premium;
 if(name==="clear"){s.start=null;s.end=null;s.pending=false;}
 if(name==="today"){s.start=today;s.end=today;s.month=new Date(today);}
 if(name==="last7"){s.start=addDays(today,-6);s.end=today;s.month=new Date(today);}
 if(name==="month"){s.start=makeDate(today.getFullYear(),today.getMonth(),1);s.end=makeDate(today.getFullYear(),today.getMonth()+1,0);s.month=new Date(today);}
 renderCalendar("premium");
}
document.querySelectorAll("[data-preset]").forEach(btn=>btn.addEventListener("click",()=>setPreset(btn.dataset.preset)));
document.getElementById("apply-range").addEventListener("click",()=>{
 const s=states.premium;
 if(!s.start||!s.end){notify("Select both a start date and an end date.");return;}
 notify(`Range applied: ${fmt(s.start)} – ${fmt(s.end)}`);
});
renderCalendar("basic");renderCalendar("premium");
