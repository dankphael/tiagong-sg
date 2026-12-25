// Checks for an uploaded ~10-second recording, shared by
// api/contributions and api/review/answer.

// Base audio types accepted from either MediaRecorder or a user-picked file;
// a `;codecs=…` parameter (as MediaRecorder produces) is stripped before
// comparing, so e.g. "audio/webm;codecs=opus" matches "audio/webm" here.
const VALID_AUDIO_BASE_TYPES = ['audio/webm', 'audio/ogg', 'audio/mp4', 'audio/mpeg', 'audio/aac', 'audio/x-m4a', 'audio/wav', 'audio/x-wav', 'audio/flac'];
const MAX_AUDIO_BASE64_CHARS = 1_400_000; // ~1MB decoded — generous for a ~10s clip, recorded or uploaded
const MAX_AUDIO_DURATION_MS = 11_000;

export function normalizeAudioMimeType(mimeType) {
  return typeof mimeType === 'string' ? mimeType.split(';')[0].trim().toLowerCase() : '';
}

export function validateAudioFields(audioData, audioMimeType, durationMs) {
  if (typeof audioData !== 'string' || audioData.length === 0) return 'audioData is required';
  if (audioData.length > MAX_AUDIO_BASE64_CHARS) return 'Recording is too large (max ~10 seconds)';
  if (!VALID_AUDIO_BASE_TYPES.includes(normalizeAudioMimeType(audioMimeType))) return 'Invalid audio format';
  if (typeof durationMs !== 'number' || durationMs <= 0 || durationMs > MAX_AUDIO_DURATION_MS) return 'Invalid recording duration';
  return null;
}
