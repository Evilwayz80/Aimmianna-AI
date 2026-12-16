
(function () {
  // === REALISTIC WARDROBE & BODY MOVEMENT ENGINE ===
  let showcaseSpinTimer = 0;
  let outfitBouncePhase = 0;

  // Trigger realistic showcase turn & cloth settle whenever an outfit/item is clicked
  document.addEventListener("click", (e) => {
    const target = e.target.closest("button, .outfit-card, [data-outfit], [data-item]");
    if (!target) return;
    const label = (target.innerText + target.id + target.className).toLowerCase();
    if (label.includes("outfit") || label.includes("wardrobe") || label.includes("skirt") || label.includes("dress") || label.includes("boots") || label.includes("vans") || label.includes("wing") || label.includes("keep")) {
      showcaseSpinTimer = 1.6; // Smooth 1.6s runway turn & fabric settle
      outfitBouncePhase = 1.0;
    }
  });

  // Hook into Three.js animation loop if scene/avatar is exposed globally
  function animateWardrobePhysics() {
    requestAnimationFrame(animateWardrobePhysics);
    const t = performance.now() * 0.0025;
    const avatar = window.aimmiannaAvatar || window.avatarMesh || window.playerAvatar;
    if (!avatar) return;

    // 1. Natural breathing, hip weight-shift & showcase turn when trying outfits
    if (showcaseSpinTimer > 0) {
      showcaseSpinTimer -= 0.016;
      avatar.rotation.y += 0.065; // Smooth showcase spin
    } else {
      // Subtle natural idle hip sway & breathing
      avatar.rotation.y = Math.sin(t * 0.7) * 0.08;
    }

    // 2. Secondary motion on cloth, hair, wings & halo bones/meshes
    avatar.traverse((node) => {
      const n = (node.name || "").toLowerCase();
      if (n.includes("skirt") || n.includes("lace") || n.includes("chain") || n.includes("cloth")) {
        node.rotation.z = Math.sin(t * 1.8) * 0.045 + (outfitBouncePhase * 0.08 * Math.sin(t * 8));
        node.rotation.x = Math.cos(t * 1.4) * 0.03;
      } else if (n.includes("hair") || n.includes("bang") || n.includes("ponytail")) {
        node.rotation.x = Math.sin(t * 1.6) * 0.04;
        node.rotation.z = Math.cos(t * 1.3) * 0.035;
      } else if (n.includes("wing")) {
        node.rotation.y = Math.sin(t * 2.4) * 0.14; // Gentle realistic wing flutter
      } else if (n.includes("halo")) {
        node.position.y += Math.sin(t * 2.2) * 0.0004; // Subtle floating halo hover
      }
    });

    if (outfitBouncePhase > 0) outfitBouncePhase = Math.max(0, outfitBouncePhase - 0.02);
  }
  requestAnimationFrame(animateWardrobePhysics);

  // === TRANSLUCENT FLOATING REPLY + COMPACT TYPING WIDGET ===
  function buildFloatingChatWidgets() {
    if (document.getElementById("aimm-type-widget")) return;

    const replyBox = document.createElement("div");
    replyBox.id = "aimm-reply-widget";
    replyBox.innerHTML = `<strong style="color:#f472b6;">Aimmianna:</strong> <span id="aimm-reply-text">Hey Tony! My chat is tucked into this sleek transparent widget now so you have a full view of me and the room.</span>`;
    replyBox.onclick = () => replyBox.classList.toggle("minimized");
    document.body.appendChild(replyBox);

    const typeBox = document.createElement("div");
    typeBox.id = "aimm-type-widget";
    typeBox.innerHTML = `
      <input id="aimm-mini-input" type="text" placeholder="Message Aimmianna..." onkeydown="if(event.key==='Enter') window.sendWidgetChat()">
      <button onclick="window.sendWidgetChat()">Send</button>
    `;
    document.body.appendChild(typeBox);
  }

  window.sendWidgetChat = async function () {
    const inp = document.getElementById("aimm-mini-input");
    const replySpan = document.getElementById("aimm-reply-text");
    const replyBox = document.getElementById("aimm-reply-widget");
    const msg = inp.value.trim();
    if (!msg) return;
    inp.value = "";
    replyBox.classList.remove("minimized");
    replySpan.innerText = "Thinking...";

    const apiBase = localStorage.getItem("aimm_api_url") || window.location.origin;
    const token = localStorage.getItem("aimm_token") || "aimmianna_master_key_2026";
    try {
      const res = await fetch(`${apiBase}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-token": token },
        body: JSON.stringify({ message: msg, mode: "companion", speak_reply: true })
      });
      const data = await res.json();
      replySpan.innerText = data.reply || "Done!";
    } catch {
      replySpan.innerText = "Sent! (Make sure Aimmianna's local service is running on port 8000.)";
    }
  };

  window.addEventListener("DOMContentLoaded", buildFloatingChatWidgets);
  setTimeout(buildFloatingChatWidgets, 900);
})();
