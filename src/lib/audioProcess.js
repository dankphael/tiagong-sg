// Browser-side audio processing for dialect recordings:
// 1. Live waveform level meter (AnalyserNode) during recording.
// 2. Post-recording waveform analysis to reject silent / flat white-noise clips
//    with no distinct spoken articulation.
// 3. Automatic trimming of leading & trailing silence / ambient white noise,
//    re-encoded to lightweight 16 kHz mono 16-bit WAV (~32 KB/s, universally
//    playable across iOS Safari, Android, desktop browsers, and mobile apps).

const TARGET_SAMPLE_RATE = 16_000;
const FRAME_MS = 20;
const PAD_START_MS = 120;
const PAD_END_MS = 160;
const FADE_IN_MS = 10;
const FADE_OUT_MS = 15;
const MIN_OUTPUT_MS = 180;

export const NO_SPEECH_ERROR = {
  zh: "录音失败：没有检测到清晰的发音。请靠近麦克风清晰地说出这个词，再试一次。",
  en: "Recording failed — no distinct speech was detected. Please check your microphone and speak clearly, then try again.",
};

export function formatTimer(ms) {
  const safe = Math.max(0, ms || 0);
  const totalSec = safe / 1000;
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins}:${secs < 10 ? "0" : ""}${secs.toFixed(1)}`;
}

// Mix an AudioBuffer down to a single mono Float32Array.
function mixToMono(audioBuffer) {
  const { numberOfChannels, length } = audioBuffer;
  if (numberOfChannels === 1) {
    return new Float32Array(audioBuffer.getChannelData(0));
  }
  const mono = new Float32Array(length);
  for (let ch = 0; ch < numberOfChannels; ch++) {
    const data = audioBuffer.getChannelData(ch);
    for (let i = 0; i < length; i++) mono[i] += data[i];
  }
  const inv = 1 / numberOfChannels;
  for (let i = 0; i < length; i++) mono[i] *= inv;
  return mono;
}

// Resample mono PCM to TARGET_SAMPLE_RATE via OfflineAudioContext (high-quality
// sinc filter), falling back to linear interpolation if unavailable.
async function resampleMono(samples, fromRate, toRate) {
  if (fromRate === toRate) return samples;
  const outLength = Math.max(1, Math.round((samples.length * toRate) / fromRate));
  const OfflineCtx = typeof window !== "undefined" && (window.OfflineAudioContext || window.webkitOfflineAudioContext);
  if (OfflineCtx) {
    try {
      const offline = new OfflineCtx(1, outLength, toRate);
      const srcBuffer = offline.createBuffer(1, samples.length, fromRate);
      srcBuffer.copyToChannel(samples, 0);
      const source = offline.createBufferSource();
      source.buffer = srcBuffer;
      source.connect(offline.destination);
      source.start(0);
      const rendered = await offline.startRendering();
      return new Float32Array(rendered.getChannelData(0));
    } catch {
      // Fall through to linear interpolation.
    }
  }
  const out = new Float32Array(outLength);
  const ratio = (samples.length - 1) / Math.max(1, outLength - 1);
  for (let i = 0; i < outLength; i++) {
    const pos = i * ratio;
    const idx = Math.floor(pos);
    const frac = pos - idx;
    const a = samples[idx] || 0;
    const b = samples[Math.min(idx + 1, samples.length - 1)] || 0;
    out[i] = a + (b - a) * frac;
  }
  return out;
}

// Encode mono Float32Array [-1, 1] as standard 16-bit PCM WAV Blob.
function encodeWav(samples, sampleRate) {
  const numSamples = samples.length;
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);
  const writeStr = (offset, str) => {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
  };
  writeStr(0, "RIFF");
  view.setUint32(4, 36 + numSamples * 2, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true); // byte rate
  view.setUint16(32, 2, true); // block align
  view.setUint16(34, 16, true); // bits per sample
  writeStr(36, "data");
  view.setUint32(40, numSamples * 2, true);

  let offset = 44;
  for (let i = 0; i < numSamples; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    offset += 2;
  }
  return new Blob([buffer], { type: "audio/wav" });
}

export function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result || "").split(",")[1] || "");
    reader.onerror = () => reject(new Error("Failed to read audio"));
    reader.readAsDataURL(blob);
  });
}

// Pure PCM analysis & trim bounds — exported so unit tests can verify without Web Audio.
export function analyzePcm(samples, sampleRate) {
  if (!samples || samples.length === 0 || !sampleRate) {
    return { ok: false, reason: "silent" };
  }
  const frameSize = Math.max(1, Math.round((sampleRate * FRAME_MS) / 1000));
  const frameCount = Math.max(1, Math.ceil(samples.length / frameSize));
  const frameRms = new Float32Array(frameCount);
  let maxPeak = 0;
  let maxRms = 0;
  let sumRms = 0;

  for (let f = 0; f < frameCount; f++) {
    const start = f * frameSize;
    const end = Math.min(samples.length, start + frameSize);
    let sq = 0;
    for (let i = start; i < end; i++) {
      const v = samples[i];
      const av = Math.abs(v);
      if (av > maxPeak) maxPeak = av;
      sq += v * v;
    }
    const rms = Math.sqrt(sq / Math.max(1, end - start));
    frameRms[f] = rms;
    if (rms > maxRms) maxRms = rms;
    sumRms += rms;
  }

  // 1. Absolute silence / muted microphone check.
  if (maxPeak < 0.025 || maxRms < 0.01) {
    return { ok: false, reason: "silent", maxPeak, maxRms };
  }

  // 2. Noise-floor & envelope variation check (rejects steady white noise / fan hum).
  const sorted = Array.from(frameRms).sort((a, b) => a - b);
  const noiseFloor = sorted[Math.floor(sorted.length * 0.2)] || 0;
  const meanRms = sumRms / frameCount;
  let variance = 0;
  for (let f = 0; f < frameCount; f++) {
    const diff = frameRms[f] - meanRms;
    variance += diff * diff;
  }
  const rmsStd = Math.sqrt(variance / frameCount);
  const cv = rmsStd / Math.max(meanRms, 1e-6);
  const dynamicRange = maxRms - noiseFloor;
  const snrRatio = maxRms / Math.max(noiseFloor, 0.001);

  const hasBurstAboveFloor = snrRatio >= 1.95 && dynamicRange >= 0.011;
  const hasSpeechEnvelope = maxRms >= 0.025 && cv >= 0.16;

  if (!hasBurstAboveFloor && !hasSpeechEnvelope) {
    return { ok: false, reason: "no_speech", maxPeak, maxRms, noiseFloor, snrRatio, cv };
  }

  // 3. Verify minimum voiced duration (>= 60ms, i.e., 3 frames of 20ms) so a
  //    single mic click/tap alone doesn't pass as speech.
  const speechThresh = hasBurstAboveFloor
    ? Math.max(noiseFloor * 1.9, noiseFloor + 0.01, 0.01)
    : Math.max(meanRms * 0.55, 0.01);
  let activeFrames = 0;
  for (let f = 0; f < frameCount; f++) {
    if (frameRms[f] >= speechThresh) activeFrames++;
  }
  if (activeFrames < 3) {
    return { ok: false, reason: "no_speech", maxPeak, maxRms, noiseFloor, activeFrames };
  }

  // 4. Trim bounds: keep a tiny natural breathing margin before & after speech.
  const trimThresh = hasBurstAboveFloor
    ? Math.max(noiseFloor * 1.75, noiseFloor + 0.009, 0.009)
    : Math.max(noiseFloor * 0.9, 0.009);

  let firstFrame = 0;
  while (firstFrame < frameCount && frameRms[firstFrame] < trimThresh) firstFrame++;
  let lastFrame = frameCount - 1;
  while (lastFrame > firstFrame && frameRms[lastFrame] < trimThresh) lastFrame--;

  const padStart = Math.round((sampleRate * PAD_START_MS) / 1000);
  const padEnd = Math.round((sampleRate * PAD_END_MS) / 1000);
  let startSample = Math.max(0, firstFrame * frameSize - padStart);
  let endSample = Math.min(samples.length, (lastFrame + 1) * frameSize + padEnd);

  const minSamples = Math.round((sampleRate * MIN_OUTPUT_MS) / 1000);
  if (endSample - startSample < minSamples) {
    const center = Math.round((startSample + endSample) / 2);
    startSample = Math.max(0, center - Math.round(minSamples / 2));
    endSample = Math.min(samples.length, startSample + minSamples);
  }

  return { ok: true, startSample, endSample, maxPeak, maxRms, noiseFloor, snrRatio, cv };
}

// Decode, validate articulation, auto-trim front & end silence/noise, and encode as 16 kHz mono WAV.
export async function analyzeAndTrimAudio(blob, fallbackDurationMs = 0) {
  const Ctx = typeof window !== "undefined" && (window.AudioContext || window.webkitAudioContext);
  if (!Ctx) {
    const base64 = await blobToBase64(blob);
    return { ok: true, blob, base64, mimeType: blob.type || "audio/webm", durationMs: fallbackDurationMs || 1000, originalDurationMs: fallbackDurationMs || 1000, trimmedMs: 0 };
  }

  const ctx = new Ctx();
  try {
    const arrayBuffer = await blob.arrayBuffer();
    const audioBuffer = await ctx.decodeAudioData(arrayBuffer);
    const sampleRate = audioBuffer.sampleRate;
    const mono = mixToMono(audioBuffer);
    const originalDurationMs = Math.round((mono.length / sampleRate) * 1000) || fallbackDurationMs;

    const analysis = analyzePcm(mono, sampleRate);
    if (!analysis.ok) {
      return {
        ok: false,
        reason: analysis.reason,
        errorZh: NO_SPEECH_ERROR.zh,
        errorEn: NO_SPEECH_ERROR.en,
      };
    }

    const sliced = mono.slice(analysis.startSample, analysis.endSample);

    // Smooth micro-fades prevent clicks at trimmed edges.
    const fadeIn = Math.min(Math.round((sampleRate * FADE_IN_MS) / 1000), Math.floor(sliced.length / 4));
    const fadeOut = Math.min(Math.round((sampleRate * FADE_OUT_MS) / 1000), Math.floor(sliced.length / 4));
    for (let i = 0; i < fadeIn; i++) sliced[i] *= i / Math.max(1, fadeIn);
    for (let i = 0; i < fadeOut; i++) sliced[sliced.length - 1 - i] *= i / Math.max(1, fadeOut);

    const resampled = await resampleMono(sliced, sampleRate, TARGET_SAMPLE_RATE);
    const wavBlob = encodeWav(resampled, TARGET_SAMPLE_RATE);
    const base64 = await blobToBase64(wavBlob);
    const durationMs = Math.max(100, Math.round((resampled.length / TARGET_SAMPLE_RATE) * 1000));
    const trimmedMs = Math.max(0, originalDurationMs - durationMs);

    return {
      ok: true,
      blob: wavBlob,
      base64,
      mimeType: "audio/wav",
      durationMs,
      originalDurationMs,
      trimmedMs,
    };
  } catch {
    // If a browser can't decode an unusual uploaded container, don't block the user.
    const base64 = await blobToBase64(blob);
    return {
      ok: true,
      blob,
      base64,
      mimeType: blob.type || "audio/webm",
      durationMs: fallbackDurationMs || 1000,
      originalDurationMs: fallbackDurationMs || 1000,
      trimmedMs: 0,
    };
  } finally {
    ctx.close().catch(() => {});
  }
}

// Attaches a Web Audio AnalyserNode to a MediaStream and streams smoothed
// bar levels (0..1) into onLevels(number[]) at ~30fps for live visual feedback.
export function startLevelMeter(stream, onLevels, barCount = 20) {
  const Ctx = typeof window !== "undefined" && (window.AudioContext || window.webkitAudioContext);
  if (!Ctx || !stream) return () => {};
  let ctx = null;
  let rafId = null;
  let stopped = false;

  try {
    ctx = new Ctx();
    const source = ctx.createMediaStreamSource(stream);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.7;
    source.connect(analyser);

    const timeData = new Uint8Array(analyser.fftSize);
    const history = new Array(barCount).fill(0.08);
    let lastTick = 0;

    const tick = (now) => {
      if (stopped) return;
      if (now - lastTick >= 55) {
        lastTick = now;
        analyser.getByteTimeDomainData(timeData);
        let sumSq = 0;
        for (let i = 0; i < timeData.length; i++) {
          const centered = (timeData[i] - 128) / 128;
          sumSq += centered * centered;
        }
        const rms = Math.sqrt(sumSq / timeData.length);
        // Amplify speech range gently into [0.1, 1.0] for lively visual bars.
        const level = Math.max(0.1, Math.min(1, rms * 5.2));
        history.shift();
        history.push(level);
        onLevels([...history]);
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
  } catch {
    return () => {};
  }

  return () => {
    stopped = true;
    if (rafId != null) cancelAnimationFrame(rafId);
    if (ctx) ctx.close().catch(() => {});
  };
}
