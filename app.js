import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore, collection, addDoc, getDocs, deleteDoc, doc, query, orderBy, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

/* 1) أنشئ مشروع Firebase ثم ضع إعدادات Web App هنا.
   2) فعّل Authentication > Email/Password و Firestore Database.
   3) أنشئ مستخدم المالك بالبريد المحدد في Firebase Authentication. */
const firebaseConfig = {
  apiKey: "PASTE_YOUR_FIREBASE_API_KEY",
  authDomain: "PASTE_YOUR_PROJECT.firebaseapp.com",
  projectId: "PASTE_YOUR_PROJECT_ID",
  storageBucket: "PASTE_YOUR_PROJECT.appspot.com",
  messagingSenderId: "PASTE_YOUR_SENDER_ID",
  appId: "PASTE_YOUR_APP_ID"
};
const OWNER_EMAIL = "abdarrhmanemalek@gmail.com";
const configured = !firebaseConfig.apiKey.startsWith("PASTE_");
let auth, db, currentUser = null, items = [];
const $ = id => document.getElementById(id);
const categoryGrid = {games:"gamesGrid",homebrews:"homebrewsGrid",libraries:"librariesGrid",servers:"serversGrid"};
const categoryNames = {games:"الألعاب",homebrews:"Homebrews",libraries:"المكتبات",servers:"السيرفرات"};
if (configured) {
  const app = initializeApp(firebaseConfig); auth = getAuth(app); db = getFirestore(app);
  onAuthStateChanged(auth, user => {
    currentUser = user && user.email?.toLowerCase() === OWNER_EMAIL ? user : null;
    if (user && !currentUser) signOut(auth);
    updateAuthUI(); loadItems();
  });
} else {
  showAllEmpty();
  $("authMessage").textContent = "يلزم ربط Firebase أولاً حسب ملف README.";
}
function showAllEmpty(){Object.values(categoryGrid).forEach(id=>$(id).innerHTML='<div class="empty">المحتوى سيظهر هنا بعد إضافته من لوحة المالك.</div>');}
function updateAuthUI(){
  $("authArea").hidden=!!currentUser; $("loggedArea").hidden=!currentUser;
  $("signedEmail").textContent=currentUser?.email||"";
}
function notify(msg){const t=$("toast");t.textContent=msg;t.style.display="block";setTimeout(()=>t.style.display="none",2600);}
function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
async function loadItems(){
 if(!db){showAllEmpty();return;}
 try{const snap=await getDocs(query(collection(db,"content"),orderBy("createdAt","desc")));items=snap.docs.map(d=>({id:d.id,...d.data()}));renderItems();}
 catch(e){console.error(e);showAllEmpty();}
}
function renderItems(){
 Object.entries(categoryGrid).forEach(([cat,id])=>{
  const list=items.filter(x=>x.category===cat);
  $(id).innerHTML=list.length?list.map(x=>`<article class="item-card" data-name="${esc((x.name||'').toLowerCase())}">
    <div class="cover">${x.image?`<img src="${esc(x.image)}" alt="${esc(x.name)}" loading="lazy" onerror="this.remove()">`:"🎮"}</div>
    <div class="item-info"><h4>${esc(x.name)}</h4><p>${esc(x.version||"")}${x.description?" · "+esc(x.description):""}</p><a class="download" href="${esc(x.link)}" target="_blank" rel="noopener noreferrer">عرض / تحميل ↗</a></div></article>`).join(""):`<div class="empty">لا يوجد محتوى في هذا القسم حالياً.</div>`;
 });
 if(currentUser)renderAdminItems();
}
function renderAdminItems(){
 $("adminItems").innerHTML=items.length?items.map(x=>`<div class="admin-row"><span>${esc(x.name)} <small>— ${esc(categoryNames[x.category]||x.category)}</small></span><button class="delete-btn" data-delete="${x.id}">حذف</button></div>`).join(""):'<p class="muted">لم تتم إضافة محتويات بعد.</p>';
 $("adminItems").querySelectorAll("[data-delete]").forEach(btn=>btn.addEventListener("click",async()=>{
  if(!currentUser||!confirm("هل تريد حذف هذا المحتوى؟"))return;
  try{await deleteDoc(doc(db,"content",btn.dataset.delete));notify("تم الحذف");loadItems();}catch(e){notify("تعذر الحذف. تحقق من قواعد Firebase.");}
 }));
}
$("settingsBtn").onclick=()=>$("settingsModal").classList.add("show");
document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>b.closest(".modal-backdrop").classList.remove("show"));
document.querySelectorAll(".modal-backdrop").forEach(m=>m.addEventListener("click",e=>{if(e.target===m)m.classList.remove("show");}));
$("loginBtn").onclick=async()=>{
 if(!configured){$("authMessage").textContent="أكمل إعداد Firebase أولاً.";return;}
 const email=$("email").value.trim().toLowerCase(),password=$("password").value;
 if(email!==OWNER_EMAIL){$("authMessage").textContent="هذا الحساب غير مخوّل كمالك.";return;}
 try{await signInWithEmailAndPassword(auth,email,password);$("authMessage").textContent="تم تسجيل الدخول.";}
 catch(e){$("authMessage").textContent="فشل تسجيل الدخول. تحقق من البريد وكلمة المرور وإعداد Firebase.";}
};
$("logoutBtn").onclick=()=>signOut(auth);
$("openAdminBtn").onclick=()=>{$("settingsModal").classList.remove("show");$("adminModal").classList.add("show");renderAdminItems();};
$("refreshBtn").onclick=loadItems;
$("itemForm").onsubmit=async e=>{
 e.preventDefault();if(!currentUser||!db)return;
 const data={category:$("category").value,name:$("itemName").value.trim(),version:$("itemVersion").value.trim(),image:$("itemImage").value.trim(),link:$("itemLink").value.trim(),description:$("itemDescription").value.trim(),createdAt:serverTimestamp(),createdBy:currentUser.email};
 try{await addDoc(collection(db,"content"),data);e.target.reset();$("adminMessage").textContent="تمت الإضافة بنجاح.";loadItems();}
 catch(err){$("adminMessage").textContent="تعذرت الإضافة. تحقق من قواعد Firestore.";console.error(err);}
};
$("searchInput").addEventListener("input",e=>{
 const q=e.target.value.trim().toLowerCase();
 document.querySelectorAll(".item-card").forEach(card=>card.style.display=card.dataset.name.includes(q)?"":"none");
});
