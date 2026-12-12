const $ = (s) => document.querySelector(s);
const messagesEl = $("#messages"), inputEl = $("#userInput");
let history = [], busy = false, voiceReplies = true, recognition = null, listening = false;
let personality = localStorage.getItem("nova-personality") || "friendly";
const saved = localStorage.getItem("nova-history");
if (saved) { try { history = JSON.parse(saved); renderHistory(); } catch {} }

function addMessage(role, text, persist=true) {
  const row = document.createElement("div");
  row.className = `message ${role === "user" ? "user-message" : "bot-message"}`;
  const avatar = document.createElement("div"); avatar.className="mini-avatar"; avatar.textContent=role==="user"?"Y":"✦";
  const wrap=document.createElement("div"); wrap.className="bubble-wrap";
  const sender=document.createElement("span"); sender.className="sender"; sender.textContent=role==="user"?"YOU":"NOVA";
  const bubble=document.createElement("div"); bubble.className="bubble"; bubble.textContent=text;
  wrap.append(sender,bubble); row.append(avatar,wrap); messagesEl.append(row); messagesEl.scrollTop=messagesEl.scrollHeight;
  if(persist){history.push({role,content:text});history=history.slice(-24);localStorage.setItem("nova-history",JSON.stringify(history));}
}
function renderHistory(){
  messagesEl.innerHTML="";
  if(!history.length){addMessage("assistant","Hey! I'm Nova, your AI robot friend. What are we exploring today?",false);return;}
  history.forEach(m=>addMessage(m.role,m.content,false));
}
function setMood(mood){
  const stage=$("#robotStage"); stage.classList.remove("is-listening","is-thinking","is-speaking");
  if(mood) stage.classList.add(`is-${mood}`);
  else if(personality === "grumpy") stage.classList.add("is-grumpy");
  const status=$("#robotStatus");
  status.textContent=({listening:"I'm listening to you...",thinking:"Thinking of the best answer...",speaking:"Nova is speaking..."})[mood]||"Ready to chat with you";
}
async function send(text){
  text=(text||"").trim(); if(!text||busy)return;
  $("#suggestions").style.display="none"; addMessage("user",text); inputEl.value=""; inputEl.style.height="auto";
  busy=true; setMood("thinking");
  const typing=document.createElement("div");typing.className="message bot-message typing";typing.innerHTML='<div class="mini-avatar">✦</div><div class="bubble-wrap"><span class="sender">NOVA</span><div class="bubble">Thinking<span class="dots"> ···</span></div></div>';messagesEl.append(typing);messagesEl.scrollTop=messagesEl.scrollHeight;
  try{
    const response=await fetch(window.NGOMONG_AI_API_URL || "https://YOUR-WORKER-NAME.YOUR-SUBDOMAIN.workers.dev/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages:history.slice(-18), personality})});
    const data=await response.json(); if(!response.ok)throw new Error(data.error||"Something went wrong.");
    typing.remove();addMessage("assistant",data.reply); setMood("speaking"); if(voiceReplies) speak(data.reply);
    else setTimeout(()=>setMood(""),1000);
  }catch(err){typing.remove();addMessage("assistant",`I couldn't connect right now. ${err.message}`);setMood("");}
  finally{busy=false;}
}
function speak(text){
  if(!("speechSynthesis" in window)){setMood("");return;}
  speechSynthesis.cancel();const utter=new SpeechSynthesisUtterance(text);utter.lang="id-ID";utter.rate=1.02;utter.pitch=1.08;
  utter.onend=()=>setMood("");utter.onerror=()=>setMood("");speechSynthesis.speak(utter);
}
function startListening(){
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){$("#voiceHint").textContent="Voice input isn't supported in this browser. Try typing instead.";return;}
  if(listening){recognition.stop();return;}
  recognition=new SR();recognition.lang="id-ID";recognition.interimResults=true;recognition.continuous=false;listening=true;
  $("#talkLabel").textContent="Listening... tap to stop";setMood("listening");
  recognition.onresult=(e)=>{let transcript="";for(let i=e.resultIndex;i<e.results.length;i++)transcript+=e.results[i][0].transcript;if(e.results[e.results.length-1].isFinal){inputEl.value=transcript;send(transcript);}};
  recognition.onerror=()=>{listening=false;$("#talkLabel").textContent="Start talking";setMood("");};
  recognition.onend=()=>{listening=false;$("#talkLabel").textContent="Start talking";if($("#robotStatus").textContent.includes("listening"))setMood("");};
  recognition.start();
}
$("#chatForm").addEventListener("submit",e=>{e.preventDefault();send(inputEl.value);});
inputEl.addEventListener("input",()=>{inputEl.style.height="auto";inputEl.style.height=Math.min(inputEl.scrollHeight,100)+"px";});
inputEl.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();$("#chatForm").requestSubmit();}});
$("#talkButton").addEventListener("click",startListening);
$("#voiceShortcut").addEventListener("click",startListening);
$("#soundToggle").addEventListener("click",()=>{voiceReplies=!voiceReplies;$("#soundToggle").textContent=voiceReplies?"🔊":"🔇";if(!voiceReplies)speechSynthesis?.cancel();});
$("#newChat").addEventListener("click",()=>{history=[];localStorage.removeItem("nova-history");renderHistory();$("#suggestions").style.display="flex";});
$("#clearChat").addEventListener("click",()=>{$("#newChat").click();});
$("#suggestions").addEventListener("click",e=>{if(e.target.tagName==="BUTTON")send(e.target.textContent);});
