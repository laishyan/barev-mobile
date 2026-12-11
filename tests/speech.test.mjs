import assert from 'node:assert/strict';
import test from 'node:test';
import { recordSpeech } from '../speech-demo.js';
import { welcome } from '../onboarding.js';
import { cafeOpening, conversation, evaluateCafeTurn, hintForConversation } from '../practice.js';
import { readWallet } from '../companion.js';

class TestRecorder extends EventTarget {
  state = 'inactive';
  mimeType = 'audio/webm';

  start() { this.state = 'recording'; }

  stop() {
    this.state = 'inactive';
    queueMicrotask(() => {
      this.dispatchEvent(Object.assign(new Event('dataavailable'), { data: new Blob(['audio']) }));
      this.dispatchEvent(new Event('stop'));
    });
  }
}

test('records a playable blob when the browser has no transcription API', async () => {
  let released = false;
  const track = { stop() { released = true; } };
  const stream = { getTracks: () => [track] };
  Object.defineProperty(navigator, 'mediaDevices', {
    configurable: true,
    value: { getUserMedia: async () => stream },
  });
  globalThis.MediaRecorder = TestRecorder;
  globalThis.window = {};
  const controller = new AbortController();
  const recorder = await recordSpeech({
    onLimit: () => assert.fail('Unexpected timeout'), signal: controller.signal,
  });
  const { audio, transcript, transcriptionRequested } = await recorder.stop();
  assert.equal(await audio.text(), 'audio');
  assert.equal(audio.type, 'audio/webm');
  assert.equal(transcript, '');
  assert.equal(transcriptionRequested, false);
  assert.equal(released, true);
});

test('releases the microphone if the user leaves during the permission prompt', async () => {
  let grantPermission;
  let released = false;
  const track = { stop() { released = true; } };
  navigator.mediaDevices.getUserMedia = () => new Promise(resolve => { grantPermission = resolve; });
  const controller = new AbortController();
  const recording = recordSpeech({ onLimit() {}, signal: controller.signal });
  controller.abort();
  grantPermission({ getTracks: () => [track] });
  await assert.rejects(recording, { name: 'AbortError' });
  assert.equal(released, true);
});

test('automatically requests Armenian transcription and keeps the recording', async () => {
  const track = { stop() {} };
  navigator.mediaDevices.getUserMedia = async () => ({
    getTracks: () => [track],
    getAudioTracks: () => [track],
  });
  window.SpeechRecognition = class {
    start(source) {
      assert.equal(this.lang, 'hy-AM');
      assert.equal(source, track);
    }
    stop() {
      this.onresult({ results: [[{ transcript: 'Մի սուրճ։' }]] });
      this.onend();
    }
    abort() {}
  };
  const recorder = await recordSpeech({
    onLimit: () => assert.fail('Unexpected timeout'), signal: new AbortController().signal,
  });
  const { audio, transcript, transcriptionRequested } = await recorder.stop();
  assert.equal(transcript, 'Մի սուրճ։');
  assert.equal(await audio.text(), 'audio');
  assert.equal(transcriptionRequested, true);
});

test('keeps the recording when automatic transcription fails to start', async () => {
  window.SpeechRecognition = class {
    start() { throw new Error('Speech service unavailable'); }
  };
  const recorder = await recordSpeech({
    onLimit: () => assert.fail('Unexpected timeout'), signal: new AbortController().signal,
  });
  const { audio, transcript, transcriptionRequested } = await recorder.stop();
  assert.equal(await audio.text(), 'audio');
  assert.equal(transcript, '');
  assert.equal(transcriptionRequested, true);
});

test('links to the café and preserves playback when transcription is unavailable', () => {
  const wallet = readWallet();
  assert.match(welcome({ wallet }), /href="#conversation\?topic=cafe"/);
  const state = { wallet, topic: 'cafe', conversationStep: 0, speechEnabled: true, speechStatus: 'idle', transcriptionAvailable: true };
  const ready = conversation(state);
  assert.match(ready, /Start speaking in Armenian/);
  assert.match(ready, /Send typed message/);
  assert.match(ready, /aria-describedby="cafe-transcription-notice"/);
  assert.doesNotMatch(ready, /type="checkbox"/);
  const waiting = conversation({ ...state, speechStatus: 'requesting' });
  assert.match(waiting, /Cancel microphone request/);
  assert.doesNotMatch(waiting, /aria-label="Send typed message"\s+disabled/);
  const voice = conversation({
    ...state, speechResult: { audioUrl: 'blob:sample', transcript: '', transcriptionRequested: true },
  });
  assert.match(voice, /<audio controls[^>]*src="blob:sample"/);
  assert.match(voice, /Transcription was unavailable/);
  assert.match(voice, /Send typed message/);
});

test('café drink choices branch, clarify incomplete replies, and finish on the third turn', () => {
  const cases = [
    ['Մի սուրճ, խնդրում եմ։', 'coffee', 'Փոքր։', /small/],
    ['Թեյ, խնդրում եմ։', 'tea', 'Առանց կիտրոնի։', /lemon/],
    ['Ջո՞ւր ունեք։', 'water', 'Առանց գազի։', /still water/],
    ['Հյութ, խնդրում եմ։', 'juice', 'Խնձորի։', /apple/],
  ];
  for (const [order, kind, preference, followup] of cases) {
    const first = evaluateCafeTurn(0, order);
    assert.equal(first.kind, kind);
    assert.match(first.translation, followup);
    assert.equal(evaluateCafeTurn(1, 'Բարև։', kind).accepted, false);
    assert.equal(evaluateCafeTurn(1, preference, kind).accepted, true);
    assert.equal(evaluateCafeTurn(2, 'Բարև։', kind).accepted, false);
    assert.equal(evaluateCafeTurn(2, 'Այստեղ։', kind).finished, true);
    assert.match(evaluateCafeTurn(2, 'Ինձ հետ։', kind).translation, /ready in a few minutes/);
    const hint = hintForConversation({topic:'cafe',conversationStep:1,cafeOrderKind:kind});
    assert.equal(evaluateCafeTurn(1, hint, kind).accepted, true);
  }
  assert.equal(evaluateCafeTurn(0, 'Սուրճ կամ թեյ։').accepted, false);
});

test('café renders optional wording tips and keeps prior voice replies playable', () => {
  const wallet = readWallet();
  const text = 'Ես սուրճ ուզում եմ։ <script>';
  const { tip } = evaluateCafeTurn(0, text);
  assert.equal(tip.kind, 'style');
  const thread = conversation({
    wallet, topic:'cafe', conversationStep:1, cafeOrderKind:'coffee', speechEnabled:true,
    conversationHistory:[cafeOpening,{role:'user',text,audioUrl:'blob:sample',tip}],chatTipOpen:1,
  });
  assert.match(thread, /2 \/ 3/);
  assert.match(thread, /Phrasing suggestion/);
  assert.match(thread, /<audio controls[^>]*src="blob:sample"/);
  assert.match(thread, /&lt;script&gt;/);
});
