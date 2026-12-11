import { icon } from './views.js';
import { companionArt, partnerName, rewardDay } from './companion.js';
export const escape = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Authored Eastern Armenian practice lines. Responses and feedback are scripted, not AI scoring.
export const topics = [
  {id:'cafe',name:'Cascade Café',symbol:'☕',role:'Café server',color:'peach',place:'Yerevan',intro:'Order something lovely. Keep the conversation going.',steps:[
    ['Բարև՛։ Ի՞նչ կցանկանաք։','Barev. Inch ktsankanak?','Hello. What would you like?','Մի սուրճ, խնդրում եմ։','Mi surch, khndrum em.','A coffee, please.','Կցանկանամ մի սուրճ, խնդրում եմ։','Ktsankanam mi surch, khndrum em.','I would like a coffee, please.'],
    ['Տե՞ղը, թե՞ ձեզ հետ։','Teghə, te dzez het?','For here or to go?','Այստեղ։','Aystegh.','Here.','Այստեղ, շնորհակալություն։','Aystegh, shnorhakalutyun.','Here, thank you.']]},
  {id:'airport',name:'Airport arrival',symbol:'✈️',role:'Airport information desk',color:'blue',place:'Yerevan',intro:'You’ve arrived. Ask how to get into the city.',steps:[
    ['Բարև՛։ Ինչպե՞ս կարող եմ օգնել ձեզ։','Barev. Inchpes karogh em ognel dzez?','Hello. How can I help you?','Որտե՞ղ է տաքսին։','Vortegh e taksin?','Where is the taxi?','Որտե՞ղ կարող եմ տաքսի գտնել։','Vortegh karogh em taksi gtnel?','Where can I find a taxi?'],
    ['Ո՞ւր եք ուզում գնալ։','Ur ek uzum gnal?','Where do you want to go?','Քաղաքի կենտրոն։','Kaghaki kentron.','City centre.','Ուզում եմ գնալ քաղաքի կենտրոն։','Uzum em gnal kaghaki kentron.','I want to go to the city centre.']]},
  {id:'shopping',name:'Vernissage shopping',symbol:'🛍️',role:'Market seller',color:'lavender',place:'Yerevan',intro:'Find a little souvenir and ask about the price.',steps:[
    ['Բարև՛։ Ի՞նչ եք փնտրում։','Barev. Inch ek pntrum?','Hello. What are you looking for?','Նվեր։','Nver.','A gift.','Ես նվեր եմ փնտրում։','Yes nver em pntrum.','I’m looking for a gift.'],
    ['Այս մեկը ձեզ դո՞ւր է գալիս։','Ays mekə dzez dur e galis?','Do you like this one?','Որքա՞ն արժե։','Vorkan arzhe?','How much is it?','Այո՛, որքա՞ն արժե այս մեկը։','Ayo, vorkan arzhe ays mekə?','Yes. How much does this one cost?']]},
  {id:'travel',name:'A trip to Sevan',symbol:'⛵',role:'Travel companion',color:'mint',place:'Lake Sevan',intro:'Make plans for a little Armenian adventure.',steps:[
    ['Ո՞ւր կուզենաս գնալ։','Ur kuzenas gnal?','Where would you like to go?','Սևան։','Sevan.','Sevan.','Կուզենամ գնալ Սևան։','Kuzenam gnal Sevan.','I would like to go to Sevan.'],
    ['Ե՞րբ գնանք։','Yerb gnank?','When shall we go?','Վաղը։','Vaghə.','Tomorrow.','Եկեք վաղը գնանք։','Yekek vaghə gnank.','Let’s go tomorrow.']]}
];
export const speechSampleForStep = (topic, index) => topic.steps[index][3];
export const getTopic = id => topics.find(t=>t.id===id)||topics[0];
export const topicPassed = (state,id) => state.completedTopics.includes(id);
export function topicTiles(state) {
  return `<section class="topic-trail"><div class="update-heading"><span>REAL MOMENTS. YOUR ARMENIAN.</span><h2>Where shall we speak?</h2><p>Choose a situation and try a conversation.</p></div><div class="topic-grid">${topics.map(t=>`<button class="button topic-tile ${t.color}" data-topic="${t.id}"><span>${t.symbol}</span><strong>${t.name}</strong><small>${topicPassed(state,t.id)?'Practiced ✓ · room unlocked':t.id==='cafe'?'3 turns · café conversation':'2 turns · guided preview'}</small>${icon('arrow',16)}</button>`).join('')}</div></section>`;
}
// The café is a carefully authored branching proof of concept, not a generative AI.
// Tips are shown only for expressions the demo actually recognizes.
const lowerHy = text => String(text || '').normalize('NFC').toLocaleLowerCase('hy').replace(/[՞՜՛]/g, '').replace(/[։,.!?]/g, ' ').replace(/\s+/g, ' ').trim();
const hasAny = (text, expressions) => expressions.some(word => text.includes(word));
export const cafeOpening = {role:'assistant',text:'Բարև ձեզ։ Ի՞նչ կցանկանաք պատվիրել։',transliteration:'Barev dzez. Inch ktsankanak patvirel?',translation:'Hello! What would you like to order?'};
const cafeOptions = {
  coffee: {
    match:['սուրճ'], item:'սուրճ',
    followup:'Իհարկե։ Փո՞քր, միջի՞ն, թե՞ մեծ սուրճ կցանկանաք։',
    transliteration:'Iharke. Pokr, mijin, te mets surch ktsankanak?',
    translation:'Of course. Would you like a small, medium, or large coffee?',
    hint:'Փոքր սուրճ, խնդրում եմ։',
    choices:['փոքր','մեծ','միջին'],
    clarification:'Փո՞քր, միջի՞ն, թե՞ մեծ սուրճ կցանկանաք։'
  },
  tea: {
    match:['թեյ'], item:'թեյ',
    followup:'Իհարկե։ Թեյը կիտրոնո՞վ կցանկանաք, թե՞ առանց կիտրոնի։',
    transliteration:'Iharke. Teyə kitronov ktsankanak, te arants kitroni?',
    translation:'Of course. Would you like lemon in your tea?',
    hint:'Կիտրոնով, խնդրում եմ։',
    choices:['առանց կիտրոն','կիտրոն'],
    clarification:'Կիտրոնո՞վ, թե՞ առանց կիտրոնի։'
  },
  water: {
    match:['ջուր','ջրի'], item:'ջուր',
    followup:'Իհարկե։ Գազավորվա՞ծ ջուր կցանկանաք, թե՞ առանց գազի։',
    transliteration:'Iharke. Gazavorvats jur ktsankanak, te arants gazi?',
    translation:'Of course. Sparkling or still water?',
    hint:'Առանց գազի, խնդրում եմ։',
    choices:['առանց գազ','գազավորված','գազով','սովորական'],
    clarification:'Գազավորվա՞ծ ջուր, թե՞ առանց գազի։'
  },
  juice: {
    match:['հյութ'], item:'հյութ',
    followup:'Իհարկե։ Նարնջի՞, թե՞ խնձորի հյութ կցանկանաք։',
    transliteration:'Iharke. Narnji, te khndzori hyut ktsankanak?',
    translation:'Certainly. Orange or apple juice?',
    hint:'Նարնջի հյութ, խնդրում եմ։',
    choices:['նարնջ','խնձոր'],
    clarification:'Նարնջի՞ հյութ, թե՞ խնձորի։'
  }
};
export function hintForConversation(state) {
  const t=getTopic(state.topic);
  if(t.id!=='cafe') return t.steps[state.conversationStep][3];
  if(state.conversationStep===0) return 'Կուզենայի մի բաժակ սուրճ, խնդրում եմ։';
  if(state.conversationStep===1) return (cafeOptions[state.cafeOrderKind]||cafeOptions.coffee).hint;
  return 'Այստեղ, խնդրում եմ։';
}
function makeCafeTip(text,drink) {
  const words=text.split(' ');
  if(!words.includes('ուզում') || words.some(word=>['չեմ','չես','չի','չենք','չեք','չեն'].includes(word))) return null;
  if(!words.some(word=>['եմ','է','ենք','եք','են'].includes(word))) {
    return {kind:'grammar',highlight:'ուզում',label:'Small grammar fix',suggestion:`Ես մի բաժակ ${drink.item} եմ ուզում։`,detail:'«Ուզում»–ի հետ այստեղ պետք է նաև «եմ»։'};
  }
  if(!words.includes('եմ')) return null;
  return {kind:'style',highlight:'ուզում',label:'A more polite option',suggestion:`Կուզենայի մի բաժակ ${drink.item}, խնդրում եմ։`,detail:'«Ուզում եմ» ճիշտ է։ «Կուզենայի» պարզապես ավելի քաղաքավարի է հնչում սրճարանում։'};
}
export function evaluateCafeTurn(step, rawText, orderKind) {
  const text=lowerHy(rawText);
  if(step===0) {
    const matches=Object.entries(cafeOptions).filter(([, option])=>hasAny(text,option.match));
    if(matches.length!==1) return {accepted:false,reply:'Կներեք, չհասկացա։ Սուրճ, թեյ, ջո՞ւր, թե՞ հյութ կցանկանաք։',translation:'Sorry, I didn’t catch that. Would you like coffee, tea, water or juice?',tip:null};
    const [[kind,option]]=matches;
    return {accepted:true,kind,reply:option.followup,transliteration:option.transliteration,translation:option.translation,tip:makeCafeTip(text,option)};
  }
  if(step===1) {
    const option=cafeOptions[orderKind]||cafeOptions.coffee;
    if(!hasAny(text,option.choices)) return {accepted:false,reply:option.clarification,translation:'Could you choose one of the options?',tip:null};
    return {accepted:true,reply:'Լավ։ Այստե՞ղ կխմեք, թե՞ ձեզ հետ կտանեք։',transliteration:'Lav. Aystegh kkhmek, te dzez het ktanek?',translation:'All right. Will you have it here or take it away?',tip:null};
  }
  const takeaway=hasAny(text,['հետ կտան','հետ տան','տանել','տանելու','ձեզ հետ','ինձ հետ','հետս']);
  const here=hasAny(text,['այստեղ','տեղում','այս տեղ','հենց այստեղ']);
  if(takeaway===here) return {accepted:false,reply:'Կներեք, այստե՞ղ եք խմելու, թե՞ ձեզ հետ եք տանելու։',translation:'Sorry, is that for here or to take away?',tip:null};
  return {accepted:true,finished:true,
    reply:takeaway?'Իհարկե։ Մի քանի րոպեից ձեր պատվերը պատրաստ կլինի։':'Շատ լավ։ Նստեք, խնդրեմ, հիմա կբերեմ ձեր պատվերը։',
    translation:takeaway?'Of course. Your order will be ready in a few minutes.':'Great. Please take a seat; I’ll bring your order shortly.',tip:null};
}

// Each colored word is a prepared, optional demo hint — not an ASR quality score.
// The rules only annotate expressions that this authored café scenario recognizes.
function markForChoice(text, step, result) {
  if(!result.accepted) return [];
  const normalized=lowerHy(text);
  if(step===0) {
    const word=(cafeOptions[result.kind]||{}).item;
    return word && normalized.includes(word)
      ? [{phrase:word,tone:'good',label:'Order understood',detail:`Anush understood your order: ${word}։`}]
      : [];
  }
  if(step===1) {
    const option=cafeOptions[result.orderKind]||cafeOptions.coffee;
    const phrase=option.choices.find(p=>normalized.includes(p));
    return phrase?[{phrase,tone:'good',label:'Clear choice',detail:'You answered Anush’s follow-up question clearly.'}]:[];
  }
  const phrase=['այստեղ','տեղում','ինձ հետ','ձեզ հետ','հետս','տանելու'].find(p=>normalized.includes(p));
  return phrase?[{phrase,tone:'good',label:'Understood',detail:'Anush understood whether your order is for here or to take away.'}]:[];
}
export function demoMarks(step, text, result, orderKind) {
  const base=markForChoice(text,step,{...result,orderKind});
  if(result.tip) {
    base.push({phrase:result.tip.highlight,tone:result.tip.kind==='grammar'?'fix':'suggestion',label:result.tip.label,detail:result.tip.detail,suggestion:result.tip.suggestion});
  }
  return base;
}
function markedMessageText(text,marks,index,openKey) {
  const matches=[];
  const lower=String(text).toLocaleLowerCase('hy');
  for(const [markIndex,mark] of (marks||[]).entries()) {
    const at=lower.indexOf(mark.phrase.toLocaleLowerCase('hy'));
    if(at<0) continue;
    const end=at+mark.phrase.length;
    if(matches.some(m=>at<m.end&&end>m.start)) continue;
    matches.push({start:at,end,mark,markIndex});
  }
  matches.sort((a,b)=>a.start-b.start);
  let cursor=0;
  let html='';
  for(const m of matches) {
    const key=`${index}:${m.markIndex}`;
    html+=escape(text.slice(cursor,m.start));
    html+=`<button type="button" class="button chat-word-mark chat-word-${m.mark.tone}" data-action="chat-mark-tip" data-tip-key="${key}" aria-controls="chat-tip-${index}" aria-expanded="${openKey===key}" aria-label="${escape(m.mark.label)}: tap to view">${escape(text.slice(m.start,m.end))}</button>`;
    cursor=m.end;
  }
  return html+escape(text.slice(cursor));
}
function replyBubble({ text='', audioUrl, transcriptSource, marks=[], tip, index=0, openKey=null }) {
  if(!marks.length && tip) marks=[{phrase:tip.highlight,tone:tip.kind==='grammar'?'fix':'suggestion',label:tip.label,detail:tip.detail,suggestion:tip.suggestion}];
  const active=(marks||[]).find((_,i)=>openKey===`${index}:${i}`);
  const anyNeedsFix=marks.some(m=>m.tone==='fix');
  const tipCount=marks.filter(m=>m.tone!=='good').length;
  return `<div class="chat-row chat-row-user"><div class="chat-user-stack"><article class="chat-bubble chat-user">
    <span class="chat-author">You · ${audioUrl?'voice message':'typed reply'}</span>
    ${audioUrl?`<audio controls preload="metadata" src="${escape(audioUrl)}" aria-label="Replay your recorded Armenian reply"></audio>`:''}
    ${audioUrl?`<span class="chat-transcript-label">${transcriptSource==='automatic'?'Recognized words':transcriptSource==='edited'?'Your reviewed transcript':'Your typed transcript'}</span>`:''}
    ${text?`<strong lang="hy" class="chat-reply-text">${markedMessageText(text,marks,index,openKey)}</strong>`:''}
  </article>
  <div class="chat-turn-feedback"><span>✓ ${anyNeedsFix?'Message understood':'Reply received'}</span>${tipCount?`<span class="chat-tip-count">✦ ${tipCount} ${tipCount===1?'tip':'tips'} · tap highlighted text</span>`:''}</div>
  ${active?`<aside class="chat-tip-popover" id="chat-tip-${index}" aria-label="Example language suggestion"><div class="chat-tip-top"><strong>${escape(active.label)}</strong><button class="button" data-action="chat-tip-close" aria-label="Close language suggestion">×</button></div><p lang="hy">${escape(active.detail)}</p>${active.suggestion?`<div class="chat-tip-example"><small>YOU COULD ALSO SAY</small><strong lang="hy">${escape(active.suggestion)}</strong></div>`:''}<span class="chat-tip-disclaimer">Illustrative feedback · based on this guided café example.</span></aside>`:''}
  </div></div>`;
}

function cafeMessage(message, index, openTip) {
  if(message.role==='user') return replyBubble({...message,index,openKey:openTip});
  return `<div class="chat-row chat-row-ai"><span class="chat-face chat-face-anush" aria-hidden="true"><img src="assets/anoush-3d.png" alt=""></span><article class="chat-bubble chat-ai">
    <span class="chat-author">Anush · café server</span><strong lang="hy">${escape(message.text)}</strong>
    ${message.transliteration?`<span class="chat-transliteration">${escape(message.transliteration)}</span>`:''}<small>${escape(message.translation)}</small>
    <button class="button chat-listen" data-action="topic-audio" data-speech-text="${escape(message.text)}" aria-label="Hear the Armenian phrase">${icon('speaker',15)} Listen</button>
  </article></div>`;
}

function previousExchange(t, index, answer) {
  const line = t.steps[index];
  return `<div class="chat-row chat-row-ai"><span class="chat-face" aria-hidden="true">${t.symbol}</span><article class="chat-bubble chat-ai"><span class="chat-author">${escape(t.role)}</span><strong lang="hy">${line[0]}</strong><small>${escape(line[2])}</small></article></div>
    ${replyBubble(answer)}`;
}
function practiceSolution(t, index) {
  const line = t.steps[index];
  return `<section class="chat-solution conversation-feedback" tabindex="-1" aria-label="Solution card">
    <div class="chat-solution-head"><span class="chat-solution-sparkle">✦</span><div><strong>Solution Card</strong><small>Guided example</small></div></div>
    <div class="chat-solution-suggestion"><span>TRY THIS EXPRESSION</span><strong lang="hy">${line[6]}</strong><small>${escape(line[8])}</small></div>
    <div class="chat-solution-actions"><button class="button chat-primary-action" data-action="conversation-next">${index===0?'Continue chat →':'Finish practice ✓'}</button></div>
  </section>`;
}
export function conversation(state) {
  const t=getTopic(state.topic);
  const idx=state.conversationStep;
  const step=t.steps[idx];
  const isCafe=t.id==='cafe';
  const answered=!isCafe && state.conversationFeedback;
  const history=state.conversationHistory||[];
  const voice=state.speechResult;
  const requesting=state.speechStatus==='requesting';
  const preparing=state.speechStatus==='analyzing';
  const busy=requesting || preparing;
  const recording=state.speechStatus==='recording';
  const typingDisabled=preparing || recording;
  const voiceEnabled=isCafe && state.speechEnabled;
  const transcript=isCafe
    ? (history.length ? history : [cafeOpening]).map((message,index)=>cafeMessage(message,index,state.chatTipOpen)).join('')
    : history.map((item,i)=>previousExchange(t,i,item)).join('');
  const turnCount=isCafe ? 3 : t.steps.length;
  const completion=`<section class="chat-finish" tabindex="-1"><span>🌿</span><h2>You kept the conversation going!</h2><p>You completed ${turnCount} turns in Armenian.${isCafe&&history.some(message=>message.marks?.some(mark=>mark.tone!=='good'))?' You can review the optional word tips in your replies above.':''}</p>${isCafe?'<p class="chat-evaluation-note">This guided prototype gives example wording tips. Pronunciation and fluency are not scored.</p>':''}<strong>${state.conversationReward?'🪙 +30 coins earned':'✓ Practice complete'}</strong><button class="button chat-primary-action" data-topic-room="${t.id}">Explore the ${escape(t.name)} room →</button>${isCafe?'<button class="button chat-outline-action" data-action="chat-restart">Practice again</button>':''}<button class="button chat-outline-action" data-route="quests">Back to the map</button></section>`;
  return `<div class="screen conversation-screen conversation-chat-screen">
    <header class="conversation-top chat-top"><button class="button floating-back" data-route="quests" aria-label="Back to map">←</button><div class="chat-top-center"><strong>${t.symbol} ${escape(t.name)}</strong><small>Everyday Armenian · Level 1</small></div><button class="button floating-back" data-route="settings" aria-label="Conversation settings">${icon('speaker')}</button></header>
    <div class="chat-partner-bar"><div class="chat-partner-art">${isCafe?'<img class="chat-anoush-art" src="assets/anoush-3d.png" alt="">':companionArt(state.wallet)}</div><div class="chat-partner-copy"><h1 tabindex="-1">Practice with ${isCafe?'Anush':escape(partnerName(state.wallet))}</h1><span>Playing your ${escape(t.role.toLowerCase())}</span></div><span class="chat-turn-pill">${state.conversationDone?'Done':`${idx+1} / ${turnCount}`}</span></div>
    <div class="chat-stage-indicator"><span>01 · Listen</span><span class="current">02 · Speak</span><span>03 · Improve</span></div>
    <div class="chat-thread" id="chat-thread" role="log" aria-label="Conversation messages">
      ${isCafe?'<div class="chat-day-line">Guided café conversation · Yerevan</div>':''}
      ${transcript}
      ${state.conversationDone?completion:`
      ${!isCafe?`
      <div class="chat-day-line">${idx===0?'Conversation started':'Next turn'} · ${escape(t.place)}</div>
      <div class="chat-row chat-row-ai"><span class="chat-face" aria-hidden="true">${t.symbol}</span><article class="chat-bubble chat-ai"><span class="chat-author">${escape(t.role)} · guided conversation</span><strong lang="hy">${step[0]}</strong><span class="chat-transliteration">${escape(step[1])}</span><small>${escape(step[2])}</small><button class="button chat-listen" data-action="topic-audio" aria-label="Hear the Armenian phrase">${icon('speaker',15)} Listen</button></article></div>
      ${answered?`${replyBubble({text:state.conversationDraft})}${practiceSolution(t,idx)}`:''}
      `:''}
      ${state.speechError?`<div class="chat-inline-error" role="alert">${escape(state.speechError)}<button class="button" data-action="speech-clear">Try again</button></div>`:''}
      ${recording?'<p class="chat-activity" role="status"><span class="chat-live-dot"></span> Recording… tap the microphone again to stop (max 15 seconds).</p>':''}
      ${busy?`<p class="chat-activity" role="status"><span class="chat-live-dot"></span> ${requesting?'Waiting for microphone permission…':'Preparing your voice reply…'}</p>`:''}
      ${requesting?'<button class="button chat-outline-action" data-action="speech-clear">Cancel microphone request</button>':''}
      `}
    </div>
    ${!state.conversationDone&&!answered?`<div class="chat-composer">
      ${voice?`<section class="chat-voice-preview" aria-label="Recording ready to review"><div class="chat-voice-preview-top"><strong>🎙 Your voice reply</strong><button type="button" class="button chat-preview-discard" data-action="speech-clear">Discard</button></div><audio controls preload="metadata" src="${escape(voice.audioUrl)}" aria-label="Play back recording before sending"></audio><div class="chat-preview-text"><small>${voice.transcript?'Recognized Armenian · you can edit it below':'Transcription not available'}</small><p lang="hy">${escape(state.conversationDraft||voice.transcript||'Type what you said in the box below.')}</p></div><small class="chat-preview-guidance">${voice.transcript?'Check the words, then send your voice reply.':'Your recording is saved. Type the words you spoke to continue this guided demo.'}</small></section>`:''}
      <details class="chat-hint"><summary>✦ Need a hint? <span>Show an example phrase</span></summary><div class="chat-hint-body"><strong lang="hy">${escape(hintForConversation(state))}</strong>${isCafe?'':`<small>${escape(step[5])}</small>`}<button class="button" data-action="use-topic-phrase" ${typingDisabled?'disabled':''}>Use this phrase in chat ↗</button></div></details>
      <div class="chat-compose-row">
        ${voiceEnabled?`<button class="button chat-microphone ${recording?'recording':''}" type="button" data-action="${recording?'speech-stop':'speech-start'}" ${busy?'disabled':''} ${state.transcriptionAvailable?'aria-describedby="cafe-transcription-notice"':''} aria-label="${recording?'Stop recording':voice?'Record a new voice reply':'Start speaking in Armenian'}" title="${recording?'Stop recording':voice?'Record again':'Speak Armenian'}">${recording?'■':icon('mic',22)}</button>`:''}
        <form class="conversation-form chat-form"><label class="chat-visually-hidden" for="conversation-answer">Type an Armenian message</label><textarea id="conversation-answer" rows="1" maxlength="240" placeholder="Or type in Armenian…" ${typingDisabled?'disabled':''} required>${escape(state.conversationDraft||'')}</textarea><button class="button chat-send" type="submit" aria-label="Send typed message" ${typingDisabled?'disabled':''}>${icon('arrow',20)}</button></form>
      </div>
      <p class="chat-composer-note">${recording?'Recording your answer now…':voiceEnabled?'Tap the mic to record, or type your reply':t.id==='cafe'?'Microphone unavailable here. You can type your reply.':'Type your reply in Armenian'} <button class="button chat-info" data-action="chat-info" aria-label="How this demo works">ⓘ</button></p>
      ${voiceEnabled&&state.transcriptionAvailable?'<p class="chat-transcription-note" id="cafe-transcription-notice">Recording may send audio to your browser’s speech service for transcription.</p>':''}
    </div>`:''}
  </div>`;
}
export function rewards(state) {
  const daily=state.wallet.earned.includes('daily:'+rewardDay()),invite=state.wallet.earned.includes('invite:demo-friend');
  return `<div class="screen rewards-screen"><header class="conversation-top"><button class="button floating-back" data-route="quests" aria-label="Back to map">←</button><span>YOUR LITTLE WINS</span><span>🪙 ${state.wallet.coins}</span></header><h1 tabindex="-1">Small steps.<br><em>Lovely rewards.</em></h1><p>A little practice goes a long way.</p><section class="reward-streak"><span>🔥</span><div><strong>14-day streak</strong><p>A visual preview of your practice rhythm.</p></div><div class="streak-week">${['M','T','W','T','F','S','S'].map((d,i)=>`<span>${d}<i>${i<4?'✓':'·'}</i></span>`).join('')}</div></section><section class="practice-card"><span>TODAY’S ADVENTURES</span><div class="reward-row"><span>🗣️</span><div><h2>Keep a conversation going</h2><p>30 coins for each new topic.</p></div><button class="button update-secondary" data-topic="cafe">Practice ↗</button></div><div class="reward-row"><span>🌞</span><div><h2>A daily thank-you</h2><p>Try a little Armenian aloud.</p></div><button class="button update-secondary" data-action="daily-challenge" ${daily?'disabled':''}>${daily?'Done ✓':'+20'}</button></div>${state.dailyChallengeOpen&&!daily?'<div class="daily-coin-challenge"><strong lang="hy">Շնորհակալություն։</strong><span>Shnorhakalutyun. · Thank you.</span><p>Say the phrase aloud. This is self-marked demo practice.</p><button class="button" data-action="claim-daily">I practiced · collect 20 coins</button></div>':''}<div class="reward-row"><span>💌</span><div><h2>Bring a friend along</h2><p>Preview the invitation bonus.</p></div><button class="button update-secondary" data-action="invite-preview" ${invite?'disabled':''}>${invite?'Done ✓':'+50'}</button></div>${state.inviteOpen&&!invite?'<div class="daily-coin-challenge"><strong>BAREV-FRIEND · sample code</strong><p>No invitation is sent. Preview one friend joining.</p><button class="button" data-action="claim-invite">Simulate a join · +50</button></div>':''}</section><button class="button update-primary" data-route="companion">Spend your coins in the wardrobe ↗</button><p class="practice-disclosure">Local demo rewards · daily once per Yerevan calendar day; each topic and simulated invitation once. Streak is illustrative.</p></div>`;
}
