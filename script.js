/* LIFE ADMIN — vanilla JavaScript application */
const STORAGE_KEY = "lifeAdminData_v1";
const NAME_KEY = "lifeAdminName_v1";
const USERS_KEY = "lifeAdminUsers_v1";
const SESSION_KEY = "lifeAdminSession_v1";
let currentUser = null;

const CONFIG = {
  documents: { title:"Documents", description:"Keep important documents organized and stay ahead of expiry dates.", eyebrow:"YOUR DOCUMENT VAULT", icon:"▤", singular:"document" },
  subscriptions: { title:"Subscriptions", description:"Keep recurring services and renewal dates in one place.", eyebrow:"RECURRING SERVICES", icon:"↻", singular:"subscription" },
  bills: { title:"Bills & payments", description:"Track what needs to be paid and what has already been settled.", eyebrow:"PAYMENT OVERVIEW", icon:"▧", singular:"bill" },
  warranties: { title:"Warranties", description:"Keep product purchase details and warranty dates easy to find.", eyebrow:"PRODUCT PROTECTION", icon:"◇", singular:"warranty" },
  reminders: { title:"Reminders", description:"Capture the little things you don't want to forget.", eyebrow:"YOUR PERSONAL REMINDER LIST", icon:"♧", singular:"reminder" }
};
const DEFAULT_DATA = { documents:[], subscriptions:[], bills:[], warranties:[], reminders:[] };
let data = structuredClone(DEFAULT_DATA);
let currentPage = "dashboard";
let toastTimer;

function loadData(){
  if(!currentUser) return structuredClone(DEFAULT_DATA);
  try {
    const saved = JSON.parse(localStorage.getItem(userDataKey(currentUser.email)));
    if(saved && typeof saved === "object") return {...structuredClone(DEFAULT_DATA), ...saved};
  } catch(error){ console.warn("Could not read saved data", error); }
  return structuredClone(DEFAULT_DATA);
}
function userDataKey(email){ return "lifeAdminData_user_"+email.toLowerCase(); }
function saveData(){ if(currentUser) localStorage.setItem(userDataKey(currentUser.email), JSON.stringify(data)); }
function getUsers(){
  try { const users=JSON.parse(localStorage.getItem(USERS_KEY)||"[]"); return Array.isArray(users)?users:[]; }
  catch(error){ return []; }
}
function saveUsers(users){ localStorage.setItem(USERS_KEY,JSON.stringify(users)); }
function showAuth(mode="login"){
  document.getElementById("authPage").classList.remove("hidden");
  document.getElementById("landingPage").classList.add("hidden");
  document.getElementById("appShell").classList.add("hidden");
  const register=mode==="register";
  document.getElementById("loginForm").classList.toggle("hidden",register);
  document.getElementById("registerForm").classList.toggle("hidden",!register);
  document.getElementById("authTitle").textContent=register?"Create your account":"Welcome back";
  document.getElementById("authSubtitle").textContent=register?"Set up your personal Life Admin workspace.":"Log in to continue to your workspace.";
  document.getElementById("loginError").textContent="";
  document.getElementById("registerError").textContent="";
}
function updateProfileLabels(){
  const name=currentUser?.name||"My profile";
  const initial=(name.trim()[0]||"P").toUpperCase();
  document.getElementById("sideInitial").textContent=initial;
  document.getElementById("topProfile").textContent=initial;
  document.getElementById("sideProfileName").textContent=name;
}
function startSession(user){
  currentUser=user;
  localStorage.setItem(SESSION_KEY,user.email);
  data=loadData();
  document.getElementById("authPage").classList.add("hidden");
  document.getElementById("landingPage").classList.add("hidden");
  document.getElementById("appShell").classList.remove("hidden");
  updateProfileLabels();
  navigate("dashboard");
}
function registerAccount(event){
  event.preventDefault();
  const name=document.getElementById("registerName").value.trim();
  const email=document.getElementById("registerEmail").value.trim().toLowerCase();
  const password=document.getElementById("registerPassword").value;
  const confirm=document.getElementById("confirmPassword").value;
  const error=document.getElementById("registerError");
  if(password!==confirm){error.textContent="Passwords do not match.";return;}
  const users=getUsers();
  if(users.some(user=>user.email===email)){error.textContent="An account with this email already exists.";return;}
  const user={name,email,password};
  // Keep records from the original single-workspace version when creating the first account.
  if(users.length===0){
    const oldData=localStorage.getItem(STORAGE_KEY);
    if(oldData) localStorage.setItem(userDataKey(email),oldData);
    const oldName=localStorage.getItem(NAME_KEY);
    if(oldName && !name) user.name=oldName;
  }
  users.push(user);saveUsers(users);
  startSession(user);showToast("Your account has been created");
}
function loginAccount(event){
  event.preventDefault();
  const email=document.getElementById("loginEmail").value.trim().toLowerCase();
  const password=document.getElementById("loginPassword").value;
  const user=getUsers().find(account=>account.email===email&&account.password===password);
  if(!user){document.getElementById("loginError").textContent="Email or password is incorrect.";return;}
  startSession(user);
}
function logout(){
  localStorage.removeItem(SESSION_KEY);
  currentUser=null;data=structuredClone(DEFAULT_DATA);
  showLanding();
}
function escapeHTML(value=""){
  return String(value).replace(/[&<>"']/g, char => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[char]));
}
function todayISO(){
  const d = new Date();
  d.setMinutes(d.getMinutes()-d.getTimezoneOffset());
  return d.toISOString().slice(0,10);
}
function dateLabel(date){
  if(!date) return "No date set";
  return new Date(date+"T00:00:00").toLocaleDateString(undefined,{day:"numeric",month:"short",year:"numeric"});
}
function daysUntil(date){
  if(!date) return null;
  const now = new Date(todayISO()+"T00:00:00");
  const target = new Date(date+"T00:00:00");
  return Math.round((target-now)/86400000);
}
function money(amount){
  const value = Number(amount || 0);
  return "Rs. "+value.toLocaleString(undefined,{maximumFractionDigits:2});
}
function allItems(){
  return Object.entries(CONFIG).flatMap(([type]) => data[type].map(item=>({...item,type})));
}
function isDone(item){
  return ["paid","completed","cancelled"].includes(item.status);
}
function itemTiming(item){
  const days = daysUntil(item.date);
  if(isDone(item)) return {label:item.status==="paid"?"Paid":item.status==="completed"?"Completed":"Cancelled",className:"neutral"};
  if(days===null) return {label:"No date",className:"neutral"};
  if(days<0) return {label:`${Math.abs(days)}d overdue`,className:"danger"};
  if(days===0) return {label:"Due today",className:"warning"};
  if(days<=7) return {label:`In ${days} day${days===1?"":"s"}`,className:"warning"};
  return {label:dateLabel(item.date),className:""};
}
function showToast(message){
  const toast=document.getElementById("toast");
  toast.textContent=message;toast.classList.add("show");
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove("show"),2600);
}
function enterApp(){
  if(currentUser){document.getElementById("landingPage").classList.add("hidden");document.getElementById("appShell").classList.remove("hidden");navigate("dashboard");}
  else showAuth("login");
}
function showLanding(){
  document.getElementById("appShell").classList.add("hidden");
  document.getElementById("landingPage").classList.remove("hidden");
  window.scrollTo(0,0);
}
function navigate(page){
  currentPage=page;
  document.querySelectorAll(".page").forEach(el=>el.classList.remove("active"));
  const pageEl=document.getElementById(page==="dashboard"?"dashboardPage":page==="settings"?"settingsPage":"managerPage");
  pageEl.classList.add("active");
  document.querySelectorAll(".side-link[data-page]").forEach(el=>el.classList.toggle("active",el.dataset.page===page));
  const title=page==="dashboard"?"Overview":page==="settings"?"Settings":CONFIG[page].title;
  document.getElementById("breadcrumbPage").textContent=title;
  document.getElementById("sidebar").classList.remove("open");
  if(CONFIG[page]) renderManager(page);
  if(page==="dashboard") renderDashboard();
  if(page==="settings") renderSettings();
}
function openModal(type, item=null){
  const modal=document.getElementById("modalBackdrop");
  const config=CONFIG[type];
  if(!config) return;
  document.getElementById("itemForm").reset();
  document.getElementById("itemId").value=item?.id||"";
  document.getElementById("itemType").value=type;
  document.getElementById("itemName").value=item?.name||"";
  document.getElementById("itemCategory").value=item?.category||"Personal";
  document.getElementById("itemDate").value=item?.date||"";
  document.getElementById("itemReminderDate").value=item?.reminderDate||"";
  document.getElementById("itemAmount").value=item?.amount??"";
  document.getElementById("itemFrequency").value=item?.frequency||"Monthly";
  document.getElementById("itemStatus").value=item?.status||defaultStatus(type);
  document.getElementById("itemNotes").value=item?.notes||"";
  document.getElementById("modalTitle").textContent=(item?"Edit ":"Add ")+config.singular;
  document.getElementById("dateField").querySelector("label");
  const dateLabelEl=document.querySelector("#dateField");
  dateLabelEl.firstChild.textContent=type==="documents"?"Expiry date":type==="subscriptions"?"Next renewal date":type==="bills"?"Due date":type==="warranties"?"Warranty expiry date":"Date (optional)";
  document.getElementById("amountField").classList.toggle("hidden",!["subscriptions","bills"].includes(type));
  document.getElementById("frequencyField").classList.toggle("hidden",type!=="subscriptions");
  document.getElementById("statusField").classList.toggle("hidden",type==="documents"||type==="warranties");
  document.getElementById("categoryField").classList.toggle("hidden",type==="subscriptions"||type==="bills");
  document.getElementById("extraField").classList.remove("hidden");
  document.getElementById("itemDate").required=type!=="reminders";
  document.getElementById("itemDate").disabled=false;
  document.getElementById("reminderDateField").classList.toggle("hidden",type==="reminders");
  modal.classList.remove("hidden");
  setTimeout(()=>document.getElementById("itemName").focus(),50);
}
function defaultStatus(type){return type==="subscriptions"?"active":type==="bills"?"pending":type==="reminders"?"pending":"active";}
function closeModal(){document.getElementById("modalBackdrop").classList.add("hidden");}
function saveItem(event){
  event.preventDefault();
  const type=document.getElementById("itemType").value;
  const id=document.getElementById("itemId").value;
  const item={
    id:id||("item_"+Date.now()+"_"+Math.random().toString(16).slice(2,7)),
    name:document.getElementById("itemName").value.trim(),
    category:document.getElementById("itemCategory").value,
    date:document.getElementById("itemDate").value,
    reminderDate:document.getElementById("itemReminderDate").value,
    amount:document.getElementById("itemAmount").value,
    frequency:document.getElementById("itemFrequency").value,
    status:document.getElementById("itemStatus").value,
    notes:document.getElementById("itemNotes").value.trim(),
    updatedAt:new Date().toISOString()
  };
  if(!item.name){showToast("Please enter a name.");return;}
  if(id){
    const index=data[type].findIndex(x=>x.id===id);
    if(index>=0)data[type][index]=item;
  }else data[type].unshift(item);
  saveData();closeModal();navigate(type);showToast(id?"Changes saved":"Item added successfully");
}
function deleteItem(type,id){
  const item=data[type].find(x=>x.id===id);
  if(!item)return;
  if(!confirm(`Delete "${item.name}"? This cannot be undone.`))return;
  data[type]=data[type].filter(x=>x.id!==id);saveData();renderManager(type);renderDashboard();showToast("Item deleted");
}
function toggleDone(type,id){
  const item=data[type].find(x=>x.id===id);if(!item)return;
  if(type==="bills")item.status=item.status==="paid"?"pending":"paid";
  else if(type==="reminders")item.status=item.status==="completed"?"pending":"completed";
  else return;
  saveData();renderManager(type);renderDashboard();showToast(type==="bills"?(item.status==="paid"?"Marked as paid":"Marked as pending"):(item.status==="completed"?"Reminder completed":"Reminder reopened"));
}
function cardHTML(item){
  const timing=itemTiming(item);
  const typeIcon=CONFIG[item.type].icon;
  const statusText= item.status==="active"?"Active":item.status==="pending"?"Pending":item.status==="paid"?"Paid":item.status==="completed"?"Completed":item.status==="cancelled"?"Cancelled":item.status||"Tracked";
  let detail=item.date?dateLabel(item.date):"No date set";
  if(["bills","subscriptions"].includes(item.type)&&item.amount)detail=money(item.amount)+(item.type==="subscriptions"?` / ${item.frequency.toLowerCase()}`:"");
  const canToggle=["bills","reminders"].includes(item.type);
  return `<article class="item-card">
    <div class="item-card-top"><span class="item-type-icon">${typeIcon}</span><span class="status-badge ${timing.className}">${escapeHTML(statusText)}</span></div>
    <h3 title="${escapeHTML(item.name)}">${escapeHTML(item.name)}</h3>
    <div class="item-category">${escapeHTML(item.category||CONFIG[item.type].title)}</div>
    <div class="item-detail"><span>${item.type==="bills"||item.type==="subscriptions"?"Amount / date":"Date"}</span><b>${escapeHTML(detail)}</b></div>
    ${item.notes?`<p class="item-notes">${escapeHTML(item.notes)}</p>`:""}
    <div class="item-detail"><span>Reminder date</span><b>${escapeHTML(item.reminderDate?dateLabel(item.reminderDate):"Not set")}</b></div>
    <div class="item-actions">${canToggle?`<button data-action="toggle" data-type="${item.type}" data-id="${item.id}">${item.status==="paid"||item.status==="completed"?"Reopen":"Mark "+(item.type==="bills"?"paid":"done")}</button>`:""}<button data-action="edit" data-type="${item.type}" data-id="${item.id}">Edit</button><button class="delete-btn" data-action="delete" data-type="${item.type}" data-id="${item.id}">Delete</button></div>
  </article>`;
}
function renderManager(type){
  const config=CONFIG[type];
  document.getElementById("managerTitle").textContent=config.title;
  document.getElementById("managerDescription").textContent=config.description;
  document.getElementById("managerEyebrow").textContent=config.eyebrow;
  document.getElementById("managerAdd").textContent="＋ Add "+config.singular;
  const query=(document.getElementById("searchInput").value||"").toLowerCase();
  const filter=document.getElementById("filterSelect").value;
  let items=data[type].filter(item=>{
    const matches=(item.name+" "+(item.category||"")+" "+(item.notes||"")).toLowerCase().includes(query);
    const days=daysUntil(item.date);
    const timing=filter==="all"||(filter==="completed"&&isDone(item))||(filter==="overdue"&&!isDone(item)&&days!==null&&days<0)||(filter==="upcoming"&&!isDone(item)&&days!==null&&days>=0);
    return matches&&timing;
  });
  document.getElementById("managerSummary").textContent=`Showing ${items.length} of ${data[type].length} ${config.title.toLowerCase()}.`;
  document.getElementById("itemGrid").innerHTML=items.map(item=>cardHTML({...item,type})).join("");
  document.getElementById("emptyState").classList.toggle("hidden",items.length!==0);
  document.getElementById("itemGrid").classList.toggle("hidden",items.length===0);
  document.getElementById("emptyAdd").textContent="＋ Add your first "+config.singular;
}
function attentionItems(){
  return allItems().filter(item=>{
    if(isDone(item)||!item.date)return false;
    const days=daysUntil(item.date);return days<=7;
  }).sort((a,b)=>daysUntil(a.date)-daysUntil(b.date));
}
function renderDashboard(){
  const name=currentUser?.name||"there";
  const hour=new Date().getHours();
  document.getElementById("greeting").textContent=`Good ${hour<12?"morning":hour<18?"afternoon":"evening"}, ${name}!`;
  document.getElementById("statDocuments").textContent=data.documents.length;
  document.getElementById("statSubscriptions").textContent=data.subscriptions.filter(x=>x.status!=="cancelled").length;
  document.getElementById("statBills").textContent=data.bills.filter(x=>x.status!=="paid").length;
  document.getElementById("statReminders").textContent=data.reminders.filter(x=>x.status!=="completed").length;
  const attention=attentionItems();
  document.getElementById("attentionList").innerHTML=attention.length?attention.slice(0,5).map(item=>{
    const timing=itemTiming(item);
    return `<div class="attention-row ${timing.className==="danger"?"overdue":""}"><div class="attention-main"><b>${escapeHTML(item.name)}</b><small>${escapeHTML(CONFIG[item.type].title)} · ${escapeHTML(item.date?dateLabel(item.date):"")}</small></div><span class="due-pill ${timing.className==="danger"?"late":""}">${escapeHTML(timing.label)}</span></div>`;
  }).join(""):`<div class="empty-inline">You're all caught up. Nothing needs attention in the next 7 days.</div>`;
  const upcoming=allItems().filter(x=>!isDone(x)&&x.date&&daysUntil(x.date)>=0).sort((a,b)=>daysUntil(a.date)-daysUntil(b.date)).slice(0,4);
  document.getElementById("upcomingList").innerHTML=upcoming.length?upcoming.map(item=>`<div class="upcoming-row"><div class="attention-main"><b>${escapeHTML(item.name)}</b><small>${escapeHTML(CONFIG[item.type].title)}</small></div><span class="due-pill">${escapeHTML(itemTiming(item).label)}</span></div>`).join(""):`<div class="empty-inline">No upcoming dates saved yet.</div>`;
}
function renderSettings(){
  document.getElementById("displayName").value=currentUser?.name||"";
  document.getElementById("profileEmail").value=currentUser?.email||"";
}
function exportData(){
  const backup={app:"Life Admin",version:1,exportedAt:new Date().toISOString(),data};
  const blob=new Blob([JSON.stringify(backup,null,2)],{type:"application/json"});
  const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="life-admin-backup.json";a.click();URL.revokeObjectURL(url);showToast("Backup downloaded");
}
function handleDelegatedClick(event){
  const target=event.target.closest("[data-action]");if(!target)return;
  const {action,type,id}=target.dataset;
  if(action==="edit"){const item=data[type].find(x=>x.id===id);openModal(type,item);}
  if(action==="delete")deleteItem(type,id);
  if(action==="toggle")toggleDone(type,id);
}
document.addEventListener("click",event=>{
  const pageButton=event.target.closest("[data-page]");
  if(pageButton&&document.getElementById("appShell").contains(pageButton)){navigate(pageButton.dataset.page);return;}
  const quick=event.target.closest("[data-quick]");
  if(quick){openModal(quick.dataset.quick==="document"?"documents":quick.dataset.quick==="subscription"?"subscriptions":quick.dataset.quick==="bill"?"bills":"reminders");return;}
  if(event.target.closest("[data-enter]")){enterApp();return;}
  handleDelegatedClick(event);
});
document.getElementById("managerAdd").addEventListener("click",()=>openModal(currentPage));
document.getElementById("quickAdd").addEventListener("click",()=>openModal("reminders"));
document.getElementById("topAdd").addEventListener("click",()=>openModal("reminders"));
document.getElementById("emptyAdd").addEventListener("click",()=>openModal(currentPage));
document.getElementById("itemForm").addEventListener("submit",saveItem);
document.getElementById("closeModal").addEventListener("click",closeModal);
document.getElementById("cancelModal").addEventListener("click",closeModal);
document.getElementById("modalBackdrop").addEventListener("click",event=>{if(event.target.id==="modalBackdrop")closeModal();});
document.addEventListener("keydown",event=>{if(event.key==="Escape")closeModal();});
document.getElementById("searchInput").addEventListener("input",()=>{if(CONFIG[currentPage])renderManager(currentPage);});
document.getElementById("filterSelect").addEventListener("change",()=>{if(CONFIG[currentPage])renderManager(currentPage);});
document.getElementById("sidebarToggle").addEventListener("click",()=>document.getElementById("sidebar").classList.toggle("open"));
document.getElementById("backHome").addEventListener("click",showLanding);
document.getElementById("saveName").addEventListener("click",()=>{
  const name=document.getElementById("displayName").value.trim();
  if(!name){showToast("Please enter your name.");return;}
  currentUser.name=name;
  const users=getUsers().map(user=>user.email===currentUser.email?{...user,name}:user);
  saveUsers(users);updateProfileLabels();renderDashboard();showToast("Profile updated");
});
document.getElementById("logoutButton").addEventListener("click",()=>{if(confirm("Log out of Life Admin?"))logout();});
document.getElementById("resetData").addEventListener("click",()=>{
  if(!confirm("This will permanently delete all Life Admin records saved in this browser. Continue?"))return;
  data=structuredClone(DEFAULT_DATA);saveData();renderDashboard();renderSettings();showToast("Local workspace reset");
});
document.getElementById("showRegister").addEventListener("click",()=>showAuth("register"));
document.getElementById("showLogin").addEventListener("click",()=>showAuth("login"));
document.getElementById("registerForm").addEventListener("submit",registerAccount);
document.getElementById("loginForm").addEventListener("submit",loginAccount);
document.getElementById("topProfile").addEventListener("click",()=>navigate("settings"));
document.getElementById("profileShortcut").addEventListener("click",()=>navigate("settings"));
document.getElementById("todayLabel").textContent=new Date().toLocaleDateString(undefined,{weekday:"short",day:"numeric",month:"short"});
document.getElementById("landingYear").textContent=new Date().getFullYear();
document.getElementById("greeting").textContent="Good morning!";
const savedEmail=localStorage.getItem(SESSION_KEY);
const savedUser=getUsers().find(user=>user.email===savedEmail);
if(savedUser) startSession(savedUser);
else showLanding();
