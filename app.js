import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore, collection, addDoc, deleteDoc, doc, onSnapshot, query, orderBy, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { getStorage, ref as storageRef, uploadBytes, getDownloadURL, deleteObject } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-storage.js";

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
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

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
$("addBtn").addEventListener("click",()=>{hideModal("settingsModal");$("itemForm").reset();$("formMessage").textContent="";clearCoverPreview();showModal("itemModal");});

function clearCoverPreview(){
  const preview=$("coverPreview"), img=$("coverPreviewImg");
  if(img.dataset.objectUrl) URL.revokeObjectURL(img.dataset.objectUrl);
  img.removeAttribute("src");delete img.dataset.objectUrl;
  preview.classList.add("hidden");
}
$("coverFile").addEventListener("change",()=>{
  const file=$("coverFile").files[0];clearCoverPreview();
  if(!file)return;
  if(!file.type.startsWith("image/")){ $("formMessage").textContent="اختار ملف صورة فقط.";$("coverFile").value="";return; }
  if(file.size>5*1024*1024){ $("formMessage").textContent="حجم الصورة كبير. الحد الأقصى 5 MB.";$("coverFile").value="";return; }
  const url=URL.createObjectURL(file);$("coverPreviewImg").src=url;$("coverPreviewImg").dataset.objectUrl=url;$("coverPreview").classList.remove("hidden");
});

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
    if(currentUser?.email===OWNER_EMAIL){const del=document.createElement("button");del.className="delete";del.textContent="حذف";del.addEventListener("click",async()=>{if(confirm(`حذف ${item.name}؟`)){try{await deleteDoc(doc(db,"content",item.id));if(item.imagePath){try{await deleteObject(storageRef(storage,item.imagePath));}catch(storageError){console.warn("تعذر حذف ملف الغلاف:",storageError);}}}catch(e){alert("تعذر الحذف: "+e.message);}}});actions.append(del);}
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
  const file=$("coverFile").files[0];
  if(file && (!file.type.startsWith("image/") || file.size>5*1024*1024)){
    $("formMessage").textContent="اختار صورة صالحة لا يتجاوز حجمها 5 MB.";return;
  }
  const submitButton=$("itemForm").querySelector('button[type="submit"]');
  submitButton.disabled=true;submitButton.textContent="جاري الحفظ...";
  let image="", imagePath="";
  try{
    if(file){
      const cleanName=file.name.replace(/[^a-zA-Z0-9._-]/g,"_");
      imagePath=`covers/${Date.now()}_${cleanName}`;
      const target=storageRef(storage,imagePath);
      await uploadBytes(target,file,{contentType:file.type});
      image=await getDownloadURL(target);
    }
    const payload={
      category:$("category").value,
      name:$("name").value.trim(),
      version:$("version").value.trim(),
      image,imagePath,
      link:$("link").value.trim(),
      description:$("description").value.trim(),
      createdAt:serverTimestamp()
    };
    await addDoc(collection(db,"content"),payload);
    $("itemForm").reset();clearCoverPreview();hideModal("itemModal");
  }
  catch(err){
    if(imagePath){try{await deleteObject(storageRef(storage,imagePath));}catch(_){}}
    $("formMessage").textContent="تعذر الحفظ أو رفع الغلاف. تأكد من تفعيل Firebase Storage ونشر قواعده: "+err.message;
  }finally{submitButton.disabled=false;submitButton.textContent="حفظ المحتوى";}
});

const contentQuery=query(collection(db,"content"),orderBy("createdAt","desc"));
onSnapshot(contentQuery,snapshot=>{
  allItems=snapshot.docs.map(d=>({id:d.id,...d.data()}));render();
},error=>{
  $("status").textContent="تعذر تحميل المحتوى. تأكد من إنشاء قاعدة Firestore ونشر قواعد الأمان.";
  console.error(error);
});
