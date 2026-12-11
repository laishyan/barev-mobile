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
  return `<section class="topic-trail"><div class="update-heading"><span>REAL MOMENTS. YOUR ARMENIAN.</span><h2>Where shall we speak?</h2><p>Choose a situation and try a conversation.</p></div><div class="topic-grid">${topics.map(t=>`<button class="button topic-tile ${t.color}" data-topic="${t.id}"><span>${t.symbol}</span><strong>${t.name}</strong><small>${topicPassed(state,t.id)?'Practiced ✓ · room unlocked':t.id==='cafe'?'🎙️ Real speech recognition demo':'2 turns · guided preview'}</small>${icon('arrow',16)}</button>`).join('')}</div></section>`;
}
// Chat-first guided practice. Only the café microphone connects to Google ASR;
// dialogue and Solution Card examples are authored, never claimed to be AI-generated.
function previousExchange(t, index, answer) {
  const line = t.steps[index];
  return `<div class="chat-row chat-row-ai"><span class="chat-face" aria-hidden="true">${t.symbol}</span><article class="chat-bubble chat-ai"><span class="chat-author">${escape(t.role)}</span><strong lang="hy">${line[0]}</strong><small>${escape(line[2])}</small></article></div>
    <div class="chat-row chat-row-user"><article class="chat-bubble chat-user"><span class="chat-author">You ${answer.method==='voice'?'· recognized speech':'· typed'}</span><strong lang="hy">${escape(answer.text)}</strong></article></div>`;
}
function practiceSolution(t, index, answer, isVoice=false, comparison=null) {
  const line = t.steps[index];
  return `<section class="chat-solution ${isVoice?'speech-result':'conversation-feedback'}" tabindex="-1" aria-label="Solution card">
    <div class="chat-solution-head"><span class="chat-solution-sparkle">✦</span><div><strong>Solution Card</strong><small>${isVoice?'Google ASR · recognized words':'Guided example · not AI grading'}</small></div></div>
    ${isVoice?`<p class="chat-solution-verdict">${escape(comparison?.title||'Here is what was recognized.')}</p><p class="chat-solution-detail">${escape(comparison?.detail||'')}</p>`:''}
    <div class="chat-solution-suggestion"><span>TRY THIS EXPRESSION</span><strong lang="hy">${line[6]}</strong><small>${escape(line[8])}</small></div>
    <p class="chat-solution-limits">${isVoice?'A matching transcript checks words only—not pronunciation, intonation, fluency or grammar.':'This suggestion is the same prepared example for every learner response.'}</p>
    <div class="chat-solution-actions">${isVoice?`<button class="button chat-outline-action" data-action="speech-clear">↻ Try again</button>`:''}<button class="button chat-primary-action" data-action="${isVoice?'speech-next':'conversation-next'}">${index===0?'Continue chat →':'Finish practice ✓'}</button></div>
  </section>`;
}
export function conversation(state) {
  const t=getTopic(state.topic);
  const idx=state.conversationStep;
  const step=t.steps[idx];
  const answered=state.speechResult || state.conversationFeedback;
  const history=state.conversationHistory||[];
  const isVoice=Boolean(state.speechResult);
  const response=isVoice?state.speechResult.transcript:state.conversationDraft;
  const busy=['requesting','analyzing'].includes(state.speechStatus);
  const recording=state.speechStatus==='recording';
  const transcript=history.map((item,i)=>previousExchange(t,i,item)).join('');
  const completion=`<section class="chat-finish" tabindex="-1"><span>🌿</span><h2>You kept the conversation going!</h2><p>You practiced two turns in Armenian. This demo does not score your pronunciation or conversation skills.</p><strong>${state.conversationReward?'🪙 +30 coins earned':'✓ Practice complete'}</strong><button class="button chat-primary-action" data-topic-room="${t.id}">Explore the ${escape(t.name)} room →</button><button class="button chat-outline-action" data-route="quests">Back to the map</button></section>`;
  return `<div class="screen conversation-screen conversation-chat-screen">
    <header class="conversation-top chat-top"><button class="button floating-back" data-route="quests" aria-label="Back to map">←</button><div class="chat-top-center"><strong>${t.symbol} ${escape(t.name)}</strong><small>Everyday Armenian · Level 1</small></div><button class="button floating-back" data-route="settings" aria-label="Conversation settings">${icon('speaker')}</button></header>
    <div class="chat-partner-bar"><div class="chat-partner-art">${companionArt(state.wallet)}</div><div class="chat-partner-copy"><h1 tabindex="-1">Practice with ${escape(partnerName(state.wallet))}</h1><span>Playing your ${escape(t.role.toLowerCase())}</span></div><span class="chat-turn-pill">${state.conversationDone?'Done':`${idx+1} / 2`}</span></div>
    <div class="chat-stage-indicator"><span>01 · Listen</span><span class="current">02 · Speak</span><span>03 · Improve</span></div>
    <div class="chat-thread" id="chat-thread" role="log" aria-label="Conversation messages">
      ${transcript}
      ${state.conversationDone?completion:`
      <div class="chat-day-line">${idx===0?'Conversation started':'Next turn'} · ${escape(t.place)}</div>
      <div class="chat-row chat-row-ai"><span class="chat-face" aria-hidden="true">${t.symbol}</span><article class="chat-bubble chat-ai"><span class="chat-author">${escape(t.role)} · guided conversation</span><strong lang="hy">${step[0]}</strong><span class="chat-transliteration">${escape(step[1])}</span><small>${escape(step[2])}</small><button class="button chat-listen" data-action="topic-audio" aria-label="Hear the Armenian phrase">${icon('speaker',15)} Listen</button></article></div>
      ${answered?`<div class="chat-row chat-row-user"><article class="chat-bubble chat-user"><span class="chat-author">You · ${isVoice?'Google recognized':'typed message'}</span><strong lang="hy">${escape(response)}</strong></article></div>${practiceSolution(t,idx,response,isVoice,state.speechResult?.comparison)}`:''}
      ${state.speechError?`<div class="chat-inline-error" role="alert">${escape(state.speechError)}<button class="button" data-action="speech-clear">Try again</button></div>`:''}
      ${recording?'<p class="chat-activity" role="status"><span class="chat-live-dot"></span> Recording… tap the microphone again to stop (max 15 seconds).</p>':''}
      ${busy?`<p class="chat-activity" role="status"><span class="chat-live-dot"></span> ${state.speechStatus==='requesting'?'Connecting to your microphone…':'Recognizing Armenian speech…'}</p>`:''}
      `}
    </div>
    ${!state.conversationDone&&!answered?`<div class="chat-composer">
      ${!answered?`<details class="chat-hint"><summary>✦ Need a hint? <span>Show an example phrase</span></summary><div class="chat-hint-body"><strong lang="hy">${step[3]}</strong><small>${escape(step[5])}</small><button class="button" data-action="use-topic-phrase">Use this phrase in chat ↗</button></div></details>`:''}
      <div class="chat-compose-row">
        ${t.id==='cafe'?`<button class="button chat-microphone ${recording?'recording':''}" type="button" data-action="${recording?'speech-stop':'speech-start'}" ${busy?'disabled':''} aria-label="${recording?'Stop recording':'Start speaking in Armenian'}" title="${recording?'Stop recording':'Speak Armenian'}">${recording?'■':icon('mic',22)}</button>`:`<span class="chat-microphone chat-mic-unavailable" title="Microphone demo is available at the café">${icon('mic',22)}</span>`}
        <form class="conversation-form chat-form"><label class="chat-visually-hidden" for="conversation-answer">Type an Armenian message</label><textarea id="conversation-answer" rows="1" maxlength="240" placeholder="${answered?'Continue to the next turn…':'Or type in Armenian…'}" ${answered||busy||recording?'disabled':''} required>${answered?'':escape(state.conversationDraft)}</textarea><button class="button chat-send" type="submit" aria-label="Send typed message" ${answered||busy||recording?'disabled':''}>${icon('arrow',20)}</button></form>
      </div>
      <p class="chat-composer-note">${answered?'Use the Solution Card above to continue.':recording?'Recording your answer now…':t.id==='cafe'?'Tap 🎙 to speak · or type your reply':'Typed conversation preview'} <button class="button chat-info" data-action="chat-info" aria-label="How this demo works">ⓘ</button></p>
    </div>`:''}
  </div>`;
}
export function rewards(state) {
  const daily=state.wallet.earned.includes('daily:'+rewardDay()),invite=state.wallet.earned.includes('invite:demo-friend');
  return `<div class="screen rewards-screen"><header class="conversation-top"><button class="button floating-back" data-route="quests" aria-label="Back to map">←</button><span>YOUR LITTLE WINS</span><span>🪙 ${state.wallet.coins}</span></header><h1 tabindex="-1">Small steps.<br><em>Lovely rewards.</em></h1><p>A little practice goes a long way.</p><section class="reward-streak"><span>🔥</span><div><strong>14-day streak</strong><p>A visual preview of your practice rhythm.</p></div><div class="streak-week">${['M','T','W','T','F','S','S'].map((d,i)=>`<span>${d}<i>${i<4?'✓':'·'}</i></span>`).join('')}</div></section><section class="practice-card"><span>TODAY’S ADVENTURES</span><div class="reward-row"><span>🗣️</span><div><h2>Keep a conversation going</h2><p>30 coins for each new topic.</p></div><button class="button update-secondary" data-topic="cafe">Practice ↗</button></div><div class="reward-row"><span>🌞</span><div><h2>A daily thank-you</h2><p>Try a little Armenian aloud.</p></div><button class="button update-secondary" data-action="daily-challenge" ${daily?'disabled':''}>${daily?'Done ✓':'+20'}</button></div>${state.dailyChallengeOpen&&!daily?'<div class="daily-coin-challenge"><strong lang="hy">Շնորհակալություն։</strong><span>Shnorhakalutyun. · Thank you.</span><p>Say the phrase aloud. This is self-marked demo practice.</p><button class="button" data-action="claim-daily">I practiced · collect 20 coins</button></div>':''}<div class="reward-row"><span>💌</span><div><h2>Bring a friend along</h2><p>Preview the invitation bonus.</p></div><button class="button update-secondary" data-action="invite-preview" ${invite?'disabled':''}>${invite?'Done ✓':'+50'}</button></div>${state.inviteOpen&&!invite?'<div class="daily-coin-challenge"><strong>BAREV-FRIEND · sample code</strong><p>No invitation is sent. Preview one friend joining.</p><button class="button" data-action="claim-invite">Simulate a join · +50</button></div>':''}</section><button class="button update-primary" data-route="companion">Spend your coins in the wardrobe ↗</button><p class="practice-disclosure">Local demo rewards · daily once per Yerevan calendar day; each topic and simulated invitation once. Streak is illustrative.</p></div>`;
}
