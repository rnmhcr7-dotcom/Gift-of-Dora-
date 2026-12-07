(function(){
 const ready=()=>window.supabaseClient&&window.DORA_SUPABASE_READY;
 let sid=null,started=0;
 function getId(){try{let v=sessionStorage.getItem("dora_session_id");if(!v){v=crypto.randomUUID();sessionStorage.setItem("dora_session_id",v)}return v}catch(e){return crypto.randomUUID()}}
 async function start(){if(!ready()||sid)return;sid=getId();started=Date.now();await window.supabaseClient.rpc("start_dora_visit",{p_session_id:sid})}
 async function end(){if(!ready()||!sid||!started)return;await window.supabaseClient.rpc("end_dora_visit",{p_session_id:sid,p_duration_seconds:Math.floor((Date.now()-started)/1000)})}
 async function view(k){if(ready()&&sid)await window.supabaseClient.rpc("record_dora_section",{p_session_id:sid,p_section_key:String(k||"unknown").slice(0,100)})}
 addEventListener("pagehide",end);
 const oldCheck=window.checkPass;
 if(typeof oldCheck==="function")window.checkPass=function(){const ok=document.getElementById("passInput")?.value.trim().toLowerCase()==="dora";oldCheck.apply(this,arguments);if(ok)start()};
 const oldGo=window.goTo;
 if(typeof oldGo==="function")window.goTo=function(id){oldGo.apply(this,arguments);if(id&& !["menuStep","loginStep","askStep"].includes(id))view(id)};
 const oldIdea=window.sendIdk;
 if(typeof oldIdea==="function")window.sendIdk=async function(){
  const field=document.getElementById("idkMsg"),msg=field?.value.trim();
  if(!msg){alert("اكتبي الفكرة أولاً 🤍");return}
  if(!ready()){alert("إعداد قاعدة البيانات غير مكتمل بعد.");return}
  const b=document.getElementById("idkSendBtn");b.disabled=true;
  const {error}=await window.supabaseClient.from("ideas").insert({message:msg});
  b.disabled=false;if(error){alert("تعذر إرسال الفكرة حالياً.");return}
  field.value="";alert("وصلت الفكرة، شكراً 🤍");window.goTo("menuStep")
 };
})();