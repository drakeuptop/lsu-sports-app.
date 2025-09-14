
const PURPLE = '#461D7C';
const tickets = JSON.parse(localStorage.getItem('tickets') || '[]');
const history = JSON.parse(localStorage.getItem('history') || '[]');

const demo = [
  { id:'1', label:'LSU SPORT', title:'Football vs. Southern Louisiana', date:'Sat, Sep 20, 2025', time:'6:45pm', badge:'SAT • 6:45PM', location:'Tiger Stadium', sec:'101', row:'30', seat:'1', count:'2' },
  { id:'2', label:'LSU SPORT', title:'Football vs. Florida',           date:'Sat, Oct 4, 2025',  time:'7:00pm', badge:'SAT • 7:00PM',  location:'Tiger Stadium', sec:'116', row:'Q',  seat:'15', count:'3' },
  { id:'3', label:'LSU SPORT', title:'Football vs. Alabama',           date:'Sat, Nov 15, 2025', time:'2:30pm', badge:'SAT • 2:30PM', location:'Tiger Stadium', sec:'420', row:'33', seat:'34', count:'4' }
];
if (!tickets.length) { tickets.push(...demo); localStorage.setItem('tickets', JSON.stringify(tickets)); }

const carousel = document.getElementById('carousel');
const dotsWrap = document.getElementById('dots');

function renderTickets(){
  carousel.innerHTML='';
  tickets.forEach(t=>{
    const card = document.createElement('article');
    card.className = 'card ticket';
    card.dataset.id = t.id;
    card.innerHTML = `
      <div class="banner">
        <span class="badge">${t.badge||''}</span>
        <button class="menu-btn" title="More">⋯</button>
        <img src="assets/lsu-ticket-logo.jpeg" alt="LSU">
      </div>
      <div class="body">
        <div class="label">${t.label||'LSU SPORT'}</div>
        <div class="title">${t.title}</div>
        <div class="meta">${t.date} • ${t.time}</div>
        <div class="row">
          <div class="meta">${t.location}</div>
          <div class="count"><img src="assets/ticket-stub.png" alt=""><span>${t.count||'1'}</span></div>
        </div>
        <div class="meta">Sec ${t.sec} • Row ${t.row} • Seat ${t.seat}</div>
      </div>
      <div class="actions">
        <button class="email">Email</button>
        <button class="transfer">Transfer</button>
      </div>`;
    card.querySelector('.email').addEventListener('click',()=>emailReceipt(t));
    card.querySelector('.transfer').addEventListener('click',()=>openTransfer(t.id));
    card.querySelector('.menu-btn').addEventListener('click',()=>openEdit(t.id));
    carousel.appendChild(card);
  });
  renderDots();
  bindSnapScroll();
}

function renderDots(){
  dotsWrap.innerHTML='';
  tickets.forEach((_,i)=>{
    const d = document.createElement('div');
    d.className = 'dot'+(i===0?' active':'');
    d.addEventListener('click',()=>scrollToCard(i));
    dotsWrap.appendChild(d);
  });
}
function activeIndex(){
  const cards=[...carousel.children];
  let min=1e9, ai=0;
  cards.forEach((c,i)=>{
    const r=c.getBoundingClientRect();
    const dx=Math.abs((r.left+r.width/2)-(window.innerWidth/2));
    if(dx<min){min=dx;ai=i;}
  });
  return ai;
}
function syncDots(){
  const idx=activeIndex();
  [...dotsWrap.children].forEach((d,i)=>d.classList.toggle('active',i===idx));
}
function scrollToCard(i){
  const card = carousel.children[i];
  if(card) card.scrollIntoView({behavior:'smooth', inline:'center'});
}
function bindSnapScroll(){
  carousel.addEventListener('scroll',()=>requestAnimationFrame(syncDots),{passive:true});
  setTimeout(syncDots,50);
}

// Transfer
function openTransfer(id){
  const dlg=document.getElementById('transferModal');
  const form=document.getElementById('transferForm');
  dlg.showModal();
  form.querySelector('.primary').onclick=()=>{
    const data=Object.fromEntries(new FormData(form));
    if(!data.name||!data.email||!data.phone) return;
    const t=tickets.find(x=>x.id===id);
    history.unshift({ts:Date.now(), ticket:`${t.title} • Sec ${t.sec} Row ${t.row} Seat ${t.seat}`, to:data});
    localStorage.setItem('history', JSON.stringify(history));
    renderHistory();
    toast('Transfer sent');
    dlg.close(); form.reset();
  };
}

// History
function renderHistory(){
  const list=document.getElementById('historyList');
  list.innerHTML='';
  if(!history.length){ list.innerHTML='<div class="history-card">No transfers yet.</div>'; return; }
  history.forEach(h=>{
    const item=document.createElement('div');
    item.className='history-card';
    const when=new Date(h.ts).toLocaleString();
    item.innerHTML=`<div><strong>Transfer</strong> → ${h.to.name} (${h.to.email})</div><div class="history-meta">${when} — ${h.ticket}</div>`;
    list.appendChild(item);
  });
}

// Edit
function openEdit(id){
  const dlg=document.getElementById('editModal');
  const form=document.getElementById('editForm');
  const t=tickets.find(x=>x.id===id);
  form.title.value=t.title; form.date.value=t.date; form.time.value=t.time;
  form.location.value=t.location; form.sec.value=t.sec; form.row.value=t.row; form.seat.value=t.seat;
  form.count.value=String(t.count||'1');
  dlg.showModal();
  form.querySelector('.primary').onclick=()=>{
    const data=Object.fromEntries(new FormData(form));
    Object.assign(t,data);
    localStorage.setItem('tickets', JSON.stringify(tickets));
    renderTickets(); toast('Ticket updated'); dlg.close();
  };
}

// Toast
function toast(msg){
  const t=document.getElementById('toast');
  t.textContent=msg; t.classList.add('show');
  setTimeout(()=>t.classList.remove('show'),1800);
}

// Bottom nav
document.querySelectorAll('.bottom-nav .nav-btn').forEach(btn=>{
  btn.addEventListener('click',()=>{
    document.querySelectorAll('.bottom-nav .nav-btn').forEach(b=>b.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach(p=>p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(btn.dataset.tab).classList.add('active');
  });
});


// Account state
const defaultAccount = { name:'Fan', email:'fan@example.com', phone:'+1 (555) 000-0000', status:'Verified' };
const account = JSON.parse(localStorage.getItem('account') || JSON.stringify(defaultAccount));

function renderAccount(){
  const card = document.getElementById('accountCard');
  card.className = 'card';
  card.innerHTML = `
    <div class="kv">
      <div>Name</div><div>${account.name}</div>
      <div>Email</div><div>${account.email}</div>
      <div>Phone</div><div>${account.phone}</div>
      <div>Status</div><div>${account.status}</div>
    </div>`;
}

function openAcctEdit(){
  const dlg = document.getElementById('acctEditModal');
  const form = document.getElementById('acctEditForm');
  form.name.value = account.name;
  form.email.value = account.email;
  form.phone.value = account.phone;
  form.status.value = account.status;
  dlg.showModal();
  form.querySelector('.primary').onclick = () => {
    const data = Object.fromEntries(new FormData(form));
    Object.assign(account, data);
    localStorage.setItem('account', JSON.stringify(account));
    renderAccount();
    toast('Account updated');
    dlg.close();
  };
}



// --- Email helpers ---
const emailDefaults = {
  "Football vs. Southern Louisiana": { to: "you@example.com", subjectPrefix: "LSU Order" },
  "Football vs. Florida":            { to: "you@example.com", subjectPrefix: "LSU Order" },
  "Football vs. Alabama":            { to: "you@example.com", subjectPrefix: "LSU Order" },
};

function resolveEmailDefaults(ticket){
  return emailDefaults[ticket.title] || { to: "you@example.com", subjectPrefix: "LSU Order" };
}

// Option 1: mailto (opens user’s email app)
function emailReceipt(ticket){
  const { to, subjectPrefix } = resolveEmailDefaults(ticket);
  const subject = `${subjectPrefix} – ${ticket.title}`;
  const lines = [
    `Event: ${ticket.title}`,
    `When: ${ticket.date} • ${ticket.time}`,
    `Where: ${ticket.location}`,
    `Seats: Sec ${ticket.sec} • Row ${ticket.row} • Seat ${ticket.seat} (${ticket.count})`,
    ``,
    `Order #: LSU-${Math.floor(100000 + Math.random()*900000)}`
  ];
  const body = encodeURIComponent(lines.join('\r\n'));
  window.location.href = `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subject)}&body=${body}`;
}

// Option 2: Serverless (scaffold) – call Netlify function if you enable it
async function sendReceiptServerless(ticket){
  const order = `LSU-${Math.floor(100000 + Math.random()*900000)}`;
  const { to, subjectPrefix } = resolveEmailDefaults(ticket);
  const res = await fetch('/.netlify/functions/send-receipt', {
    method: 'POST',
    headers: {'Content-Type':'application/json'},
    body: JSON.stringify({ to, order, ticket, subjectPrefix })
  });
  if(res.ok){ toast('Receipt emailed'); } else { toast('Email failed'); }
}


document.addEventListener('DOMContentLoaded',()=>{
  renderTickets(); renderHistory(); renderAccount();
  const ab=document.getElementById('acctEditBtn'); if(ab){ab.addEventListener('click', openAcctEdit);} 
  const ac=document.getElementById('accountCard'); if(ac){ac.addEventListener('click', openAcctEdit);} 
});
