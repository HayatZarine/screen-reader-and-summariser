

////////////
// Function to get selected text in the active tab
async function getSelectedText() {
 let [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

  const [{ result }] = await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: () => window.getSelection().toString()
  });

  return result;
}



document.getElementById("read").addEventListener("click", async () => {
  const text = await getSelectedText();
  if (text) {
    chrome.tts.speak(text, { rate: 1.0, pitch: 1.0 });
  } else {
    chrome.tts.speak("Please select some text to read.");
  }
});

document.getElementById("stop").addEventListener("click", () => {
  chrome.tts.stop();
});

// update labels on slider move
document.getElementById("rate").addEventListener("input", e => {
  document.getElementById("rateVal").textContent = e.target.value;
});
document.getElementById("pitch").addEventListener("input", e => {
  document.getElementById("pitchVal").textContent = e.target.value;
});



// populate voices
function loadVoices() {
  chrome.tts.getVoices((voices) => {
    const select = document.getElementById("voiceSelect");
    voices.forEach(v => {
      const opt = document.createElement("option");
      opt.value = v.voiceName;
      opt.textContent = v.voiceName + (v.lang ? ` (${v.lang})` : "");
      select.appendChild(opt);
    });
  });
}
loadVoices();

document.getElementById("read").addEventListener("click", async () => {
  const text = await getSelectedText();
  if (text) {
    const rate = parseFloat(document.getElementById("rate").value);
    const pitch = parseFloat(document.getElementById("pitch").value);
    const voiceName = document.getElementById("voiceSelect").value;

    const options = { rate, pitch };
    if (voiceName) options.voiceName = voiceName;

    chrome.tts.speak(text, options);
  } else {
    chrome.tts.speak("Please select some text to read.");
  }
});

document.getElementById("stop").addEventListener("click", () => {
  chrome.tts.stop();
});

//// Using HuggingFace Inference API for text summarization/paraphrasing
const API_URL = "https://api-inference.huggingface.co/models/facebook/bart-large-cnn"; 

const HF_API_KEY = "hf_token_here";

async function query(data) {
  const response = await fetch(API_URL, {
    headers: { 
      "Authorization": `Bearer ${HF_API_KEY}`,
      "Content-Type": "application/json"
    },
    method: "POST",
    body: JSON.stringify(data),
  });
  return await response.json();
}

document.getElementById("summarizeBtn").addEventListener("click", async () => {
  let [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: () => window.getSelection().toString()
  }, async (selection) => {
    const text = selection[0].result;
    if (!text) {
      alert("Select some text first!");
      return;
    }

    const result = await query({ inputs: text });
    console.log("HuggingFace Response:", result);

    // Try both possible keys
    let output = result[0]?.summary_text || result[0]?.generated_text || "⚠️ No output field found";
    alert(output);
  });
});

