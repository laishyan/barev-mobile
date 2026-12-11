const recordingLimit = 15_000;

export function canRecordSpeech() {
  return Boolean(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);
}

export function canTranscribeSpeech() {
  return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

function beginTranscription(track) {
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition = new Recognition();
  recognition.lang = 'hy-AM';
  let transcript = '';
  const finished = new Promise(resolve => {
    recognition.onresult = event => { transcript = event.results[0][0].transcript.trim(); };
    recognition.onend = () => resolve(transcript);
    recognition.onerror = () => resolve('');
  });
  // Some browsers accept a live audio track; others only support start().
  // Fall back gracefully without losing the independently saved recording.
  try { recognition.start(track); }
  catch (error) {
    try { recognition.start(); }
    catch { throw error; }
  }
  return {
    cancel() { recognition.abort(); },
    async stop() {
      try { recognition.stop(); } catch { return transcript; }
      let timeout;
      try {
        return await Promise.race([
          finished,
          new Promise(resolve => { timeout = setTimeout(() => resolve(transcript), 2000); }),
        ]);
      } finally {
        clearTimeout(timeout);
        recognition.abort();
      }
    },
  };
}

export async function recordSpeech({ onLimit, signal }) {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const releaseMicrophone = () => stream.getTracks().forEach(track => track.stop());
  const transcriptionRequested = canTranscribeSpeech();
  let recorder;
  let recognition;
  try {
    signal.throwIfAborted();
    recorder = new MediaRecorder(stream);
    recorder.start();
    if (transcriptionRequested) {
      try { recognition = beginTranscription(stream.getAudioTracks()[0]); } catch { /* Keep the recording available. */ }
    }
  } catch (error) {
    releaseMicrophone();
    throw error;
  }

  const chunks = [];
  let recordingError;
  const timeout = setTimeout(onLimit, recordingLimit);
  const finished = new Promise(resolve => {
    recorder.addEventListener('dataavailable', event => {
      if (event.data.size) chunks.push(event.data);
    });
    recorder.addEventListener('error', event => { recordingError = event.error; }, { once: true });
    recorder.addEventListener('stop', () => {
      clearTimeout(timeout);
      releaseMicrophone();
      resolve(new Blob(chunks, { type: recorder.mimeType || chunks[0]?.type }));
    }, { once: true });
  });
  function stopRecording() {
    clearTimeout(timeout);
    if (recorder.state !== 'inactive') recorder.stop();
    releaseMicrophone();
  }
  function cancel() {
    stopRecording();
    recognition?.cancel();
  }
  signal.addEventListener('abort', cancel, { once: true });
  return {
    async stop() {
      const transcript = recognition?.stop();
      stopRecording();
      const audio = await finished;
      if (recordingError) throw recordingError;
      return { audio, transcript: await transcript || '', transcriptionRequested };
    },
  };
}
