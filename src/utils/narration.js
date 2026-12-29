export function spokenText(message) {
  return message
    .replace(/\b(BFS|DFS|MST|BST|LIFO|FIFO)\b/g, word => word.split("").join(" "))
    .replace(/->|→/g, " to ")
    .replace(/<=|≤/g, " less than or equal to ")
    .replace(/>=|≥/g, " greater than or equal to ")
    .replace(/!=|≠/g, " is not equal to ")
    .replace(/</g, " less than ")
    .replace(/>/g, " greater than ")
    .replace(/==?/g, " equals ")
    .replace(/∞/g, " infinity ")
    .replace(/\s+/g, " ")
    .trim();
}

export function narrate(message, speed, onEnd, onError) {
  const synth = window.speechSynthesis;
  if (!synth || !window.SpeechSynthesisUtterance) {
    onError();
    return;
  }

  const speech = new window.SpeechSynthesisUtterance(spokenText(message));
  speech.lang = "en-US";
  speech.rate = Math.max(0.7, Math.min(1.8, Math.sqrt(speed)));
  let finished = false;
  let timeout;

  function finish(callback, cancel = false) {
    if (finished) return;
    finished = true;
    clearTimeout(timeout);
    if (cancel) synth.cancel();
    callback?.();
  }

  speech.onend = () => finish(onEnd);
  speech.onerror = () => finish(onError);
  speech.onstart = () => {
    if (finished) return;
    clearTimeout(timeout);
    const duration = Math.max(15000, speech.text.length * 200 / speech.rate);
    timeout = setTimeout(() => finish(onError, true), duration);
  };
  timeout = setTimeout(() => finish(onError, true), 6000);
  try {
    synth.speak(speech);
  } catch {
    finish(onError);
  }
  return () => finish(null, true);
}
