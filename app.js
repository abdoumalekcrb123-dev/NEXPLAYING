import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore, collection, addDoc, deleteDoc, doc, onSnapshot, query, orderBy, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCwPRwaXzKpZQUyvsGwXcu71UjbuVLDiTM",
  authDomain: "nexplaying-b3ef5.firebaseapp.com",
  projectId: "nexplaying-b3ef5",
  storageBucket: "nexplaying-b3ef5.firebasestorage.app",
  messagingSenderId: "1089423551591",
  appId: "1:1089423551591:web:2410d42b5e25c5a61f38c2",
  measurementId: "G-7WK9H7FZ35"
};

const OWNER_EMAIL = "abdarrhmanemalek@gmail.com";
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const $ = (id) => document.getElementById(id);
let currentUser = null;
let activeCategory = "all";
let allItems = [];

$("year").textContent = new Date().getFullYear();
const categoryNames = {Games:"الألعاب",Homebrews:"التطبيقات",Libraries:"المكتبات",Servers:"السيرفرات"};
const safeText = (value) => String(value ?? "");

function showModal(id){ $(id).classList.remove("hidden"); }
function hideModal(id){ $(id).classList.add("hidden"); }
$("settingsBtn").addEventListener("click",()=>showModal("settingsModal"));
document.querySelectorAll("[data-close]").forEach(b=>b.addEventListener("click",()=>hideModal(b.dataset.close)));
$("addBtn").addEventListener("click",()=>{hideModal("settingsModal");$("itemForm").reset();$("formMessage").textContent="";showModal("itemModal");});

function render(){
  const filtered = activeCategory==="all" ? allItems : allItems.filter(x=>x.category===activeCategory);
  $("itemCount").textContent = `${filtered.length} عنصر`;
  $("sectionTitle").textContent = activeCategory==="all" ? "أحدث الإضافات" : categoryNames[activeCategory];
  const grid=$("itemsGrid"); grid.replaceChildren();
  if(!filtered.length){$("status").textContent="لا يوجد محتوى في هذا القسم حالياً."; $("status").classList.remove("hidden"); return;}
  $("status").classList.add("hidden");
  filtered.forEach(item=>{
    const card=document.createElement("article");card.className="item-card";
    const cover=document.createElement("div");cover.className="cover";
    if(item.image){
      const img=document.createElement("img");img.src=item.image;img.alt=`غلاف ${safeText(item.name)}`;img.loading="lazy";
      img.onerror=()=>{cover.replaceChildren();const f=document.createElement("span");f.className="cover-fallback";f.textContent="N";cover.append(f);};cover.append(img);
    }else{const f=document.createElement("span");f.className="cover-fallback";f.textContent="N";cover.append(f);}
    const body=document.createElement("div");body.className="item-body";
    const title=document.createElement("h3");title.textContent=safeText(item.name);
    const meta=document.createElement("div");meta.className="meta";meta.textContent=`${categoryNames[item.category]||"محتوى"}${item.version?" · الإصدار "+item.version:""}`;
    const desc=document.createElement("p");desc.className="description";desc.textContent=safeText(item.description);
    const actions=document.createElement("div");actions.className="actions";
    const link=document.createElement("a");link.className="download";link.href=item.link;link.target="_blank";link.rel="noopener noreferrer";link.textContent="فتح الرابط";
    actions.append(link);
    if(currentUser?.email===OWNER_EMAIL){const del=document.createElement("button");del.className="delete";del.textContent="حذف";del.addEventListener("click",async()=>{if(confirm(`حذف ${item.name}؟`)){try{await deleteDoc(doc(db,"content",item.id));}catch(e){alert("تعذر الحذف: "+e.message);}}});actions.append(del);}
    body.append(title,meta,desc,actions);card.append(cover,body);grid.append(card);
  });
}
document.querySelectorAll(".tab").forEach(tab=>tab.addEventListener("click",()=>{
  document.querySelectorAll(".tab").forEach(t=>t.classList.remove("active"));tab.classList.add("active");
  activeCategory=tab.dataset.category;render();
}));

$("loginBtn").addEventListener("click",async()=>{
  $("authMessage").textContent="";
  const email=$("email").value.trim(), password=$("password").value;
  if(email.toLowerCase()!==OWNER_EMAIL){$("authMessage").textContent="هذا البريد غير مصرح له بإدارة الموقع.";return;}
  try{await signInWithEmailAndPassword(auth,email,password);}
  catch(e){$("authMessage").textContent="تعذر تسجيل الدخول. تحقق من البريد وكلمة المرور، ثم حاول مجدداً.";}
});
$("logoutBtn").addEventListener("click",()=>signOut(auth));
onAuthStateChanged(auth,async user=>{
  if(user && user.email?.toLowerCase()!==OWNER_EMAIL){await signOut(auth);return;}
  currentUser=user;
  $("authArea").classList.toggle("hidden",!!user);
  $("ownerArea").classList.toggle("hidden",!user);
  render();
});
$("itemForm").addEventListener("submit",async e=>{
  e.preventDefault();$("formMessage").textContent="";
  if(currentUser?.email?.toLowerCase()!==OWNER_EMAIL){$("formMessage").textContent="سجّل دخول المالك أولاً.";return;}
  const payload={
    category:$("category").value,
    name:$("name").value.trim(),
    version:$("version").value.trim(),
    image:$("image").value.trim(),
    link:$("link").value.trim(),
    description:$("description").value.trim(),
    createdAt:serverTimestamp()
  };
  try{await addDoc(collection(db,"content"),payload);hideModal("itemModal");}
  catch(err){$("formMessage").textContent="تعذر الحفظ. تأكد من نشر قواعد Firestore: "+err.message;}
});

const contentQuery=query(collection(db,"content"),orderBy("createdAt","desc"));
onSnapshot(contentQuery,snapshot=>{
  allItems=snapshot.docs.map(d=>({id:d.id,...d.data()}));render();
},error=>{
  $("status").textContent="تعذر تحميل المحتوى. تأكد من إنشاء قاعدة Firestore ونشر قواعد الأمان.";
  console.error(error);
});
