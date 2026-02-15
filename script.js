// Tabs
document.querySelectorAll(".tabs button").forEach((btn) => {
  btn.addEventListener("click", () => openTab(btn.dataset.tab));
});

function openTab(id) {
  document.querySelectorAll(".tab").forEach((t) =>
    t.classList.remove("active")
  );
  document.querySelectorAll(".tabs button").forEach((b) =>
    b.classList.remove("active")
  );

  document.getElementById(id).classList.add("active");
  document
    .querySelector(`.tabs button[data-tab="${id}"]`)
    .classList.add("active");
}

// HMAC → возвращаем raw bytes
async function hmacRaw(message, key) {
  const enc = new TextEncoder();

  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    enc.encode(key),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );

  return await crypto.subtle.sign(
    "HMAC",
    cryptoKey,
    enc.encode(message)
  );
}

// HEX encoder
function toHex(buffer) {
  return [...new Uint8Array(buffer)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

// Base64 encoder
function toBase64(buffer) {
  return btoa(String.fromCharCode(...new Uint8Array(buffer)));
}

// Generate
document.getElementById("btnGenerate").addEventListener("click", async () => {
  if (!genBody.value.trim() || !genKey.value.trim()) {
    alert("Заполните все поля!");
    return;
  }

  const raw = await hmacRaw(genBody.value, genKey.value);

  const base64 = toBase64(raw);
  const hex = toHex(raw);

  genResult.value =
    `Base64 = ${base64}\n\n` +
    `HEX = ${hex}`;
});

// Verify (сравнение по Base64)
document.getElementById("btnVerify").addEventListener("click", async () => {
  if (
    !verBody.value.trim() ||
    !verKey.value.trim() ||
    !verProvided.value.trim()
  ) {
    alert("Заполните все поля!");
    return;
  }

  const raw = await hmacRaw(verBody.value, verKey.value);
  const computedBase64 = toBase64(raw);
  const computedHex = toHex(raw);

  verComputed.value =
    `Base64 = ${computedBase64}\n\n` +
    `HEX = ${computedHex}`;

  const provided = verProvided.value.trim();

  const base64Match = computedBase64 === provided;
  const hexMatch = computedHex.toLowerCase() === provided.toLowerCase();

  if (base64Match && hexMatch) {
    verResult.textContent = "Signature is VALID (matches Base64 and HEX)";
    verResult.className = "result success";
  } else if (base64Match) {
    verResult.textContent = "Signature is VALID for Base64 but INVALID for HEX";
    verResult.className = "result success";
  } else if (hexMatch) {
    verResult.textContent = "Signature is INVALID for Base64 but VALID for HEX";
    verResult.className = "result success";
  } else {
    verResult.textContent =
      "Signature is INVALID for both Base64 and HEX";
    verResult.className = "result error";
  }
});