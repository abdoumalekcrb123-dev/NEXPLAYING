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

const OWNER_EMAIL = "abdougamingps3@gmail.com";
// ضع بيانات Cloudinary العامة هنا بعد إنشاء حساب مجاني وإعداد Unsigned Upload Preset.
// لا تضع API Secret أو كلمة مرور في هذا الملف أبداً.
const CLOUDINARY_CLOUD_NAME = "PUT_YOUR_CLOUD_NAME_HERE";
const CLOUDINARY_UPLOAD_PRESET = "PUT_YOUR_UNSIGNED_PRESET_HERE";
const MAX_COVER_BYTES = 10 * 1024 * 1024;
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
$("addBtn").addEventListener("click",()=>{hideModal("settingsModal");$("itemForm").reset();$("formMessage").textContent="";$("coverPreview").classList.add("hidden");$("coverPreview").removeAttribute("src");showModal("itemModal");});

$("coverFile").addEventListener("change",()=>{
  const file=$("coverFile").files?.[0];
  const preview=$("coverPreview");
  if(!file){preview.classList.add("hidden");preview.removeAttribute("src");return;}
  if(!file.type.startsWith("image/") || file.size>MAX_COVER_BYTES){
    $("formMessage").textContent="اختر صورة فقط، ويجب ألا يتجاوز حجمها 10 MB.";
    $("coverFile").value="";preview.classList.add("hidden");preview.removeAttribute("src");return;
  }
  $("formMessage").textContent="";
  preview.src=URL.createObjectURL(file);preview.classList.remove("hidden");
});

async function uploadCoverToCloudinary(file){
  if(!CLOUDINARY_CLOUD_NAME.startsWith("PUT_") && !CLOUDINARY_UPLOAD_PRESET.startsWith("PUT_")){
    const endpoint=`https://api.cloudinary.com/v1_1/${encodeURIComponent(CLOUDINARY_CLOUD_NAME)}/image/upload`;
    const data=new FormData();data.append("file",file);data.append("upload_preset",CLOUDINARY_UPLOAD_PRESET);
    const response=await fetch(endpoint,{method:"POST",body:data});
    const result=await response.json();
    if(!response.ok) throw new Error(result.error?.message||"فشل رفع صورة الغلاف.");
    return result.secure_url;
  }
  throw new Error("أكمل إعداد Cloudinary أولاً: اسم Cloud واسم Unsigned Preset داخل app.js.");
}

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
  const submitButton=$("itemForm").querySelector('button[type="submit"]');
  submitButton.disabled=true;submitButton.textContent="جارٍ الحفظ...";
  try{
    const selectedFile=$("coverFile").files?.[0];
    let imageUrl="";
    if(selectedFile){
      if(!selectedFile.type.startsWith("image/") || selectedFile.size>MAX_COVER_BYTES) throw new Error("حجم الصورة يجب ألا يتجاوز 10 MB ويجب أن تكون صورة.");
      $("formMessage").textContent="جارٍ رفع الغلاف... لا تغلق الصفحة.";
      imageUrl=await uploadCoverToCloudinary(selectedFile);
    }
    const payload={
      category:$("category").value,
      name:$("name").value.trim(),
      version:$("version").value.trim(),
      image:imageUrl,
      link:$("link").value.trim(),
      description:$("description").value.trim(),
      createdAt:serverTimestamp()
    };
    await addDoc(collection(db,"content"),payload);
    hideModal("itemModal");
  }catch(err){$("formMessage").textContent="تعذر الحفظ: "+err.message;}
  finally{submitButton.disabled=false;submitButton.textContent="حفظ المحتوى";}
});

const contentQuery=query(collection(db,"content"),orderBy("createdAt","desc"));
onSnapshot(contentQuery,snapshot=>{
  allItems=snapshot.docs.map(d=>({id:d.id,...d.data()}));render();
},error=>{
  $("status").textContent="تعذر تحميل المحتوى. تأكد من إنشاء قاعدة Firestore ونشر قواعد الأمان.";
  console.error(error);
});
