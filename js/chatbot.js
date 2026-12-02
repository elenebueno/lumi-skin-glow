// js/chatbot.js - Embedded AI Beauty Assistant
document.addEventListener("DOMContentLoaded", () => {
  const chatHTML = `
    <button class="ai-launcher" onclick="toggleLumiAI()">✨ Ask Lumi AI</button>
    <div class="ai-window" id="lumi-ai-window">
      <div class="ai-header">
        <span>🌸 Lumi Beauty Assistant</span>
        <span style="cursor:pointer;" onclick="toggleLumiAI()">✕</span>
      </div>
      <div class="ai-messages" id="ai-chat-body">
        <div class="msg-bot">Hi gorgeous! 💕 I'm Lumi AI! Need help choosing makeup, skincare, or paying with GCash? Ask me anything!</div>
      </div>
      <div class="ai-input-row">
        <input type="text" id="ai-user-input" placeholder="Ask about skincare, lippies, GCash..." onkeypress="if(event.key==='Enter') sendAIMessage()">
        <button onclick="sendAIMessage()">Send</button>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML("beforeend", chatHTML);
});

function toggleLumiAI() {
  document.getElementById("lumi-ai-window").classList.toggle("open");
}

function sendAIMessage() {
  const input = document.getElementById("ai-user-input");
  const text = input.value.trim();
  if (!text) return;

  const chatBody = document.getElementById("ai-chat-body");
  chatBody.innerHTML += `<div class="msg-user">${text}</div>`;
  input.value = "";

  setTimeout(() => {
    const reply = generateBeautyReply(text.toLowerCase());
    chatBody.innerHTML += `<div class="msg-bot">${reply}</div>`;
    chatBody.scrollTop = chatBody.scrollHeight;
  }, 450);
}

function generateBeautyReply(q) {
  if (q.includes("gcash") || q.includes("pay") || q.includes("payment")) {
    return `We accept fast automated GCash! Send your total to <strong>${LUMI_CONFIG.gcash.accountName}</strong> (<strong>${LUMI_CONFIG.gcash.mobileNumber}</strong>) or scan our QR at checkout, then enter your 13-digit Reference Number! 💙`;
  }
  if (q.includes("acne") || q.includes("pimple") || q.includes("rejuv") || q.includes("skincare")) {
    return "For glowing, clear skin, try our <strong>Brilliant Skin Rejuvenating Set</strong> (₱300) paired with <strong>Luxe Organix Aloe Vera Soothing Gel</strong> (₱129) to keep your skin calm and hydrated! ✨";
  }
  if (q.includes("lip") || q.includes("tint") || q.includes("blush")) {
    return "Our bestsellers are the <strong>Focallure Velvet Matte Lip Tint</strong> (₱149) and <strong>Vice Cosmetics Creamy Blush Stick</strong> (₱225) for that fresh pink Pinay glow! 💋";
  }
  if (q.includes("foundation") || q.includes("concealer") || q.includes("powder")) {
    return "For a flawless base: start with <strong>bareMinerals BAREPRO Foundation</strong>, brighten with <strong>O.TWO.O Concealer</strong>, and set with <strong>Sea Makeup Acne Blur Powder</strong>! 🎀";
  }
  return "We have makeup (foundation, concealer, blush, lippies, powder) and skincare (moisturizer, serum, toner, cleanser)! Visit our <strong>Products</strong> page or ask me for a routine recommendation! 🌸";
}
