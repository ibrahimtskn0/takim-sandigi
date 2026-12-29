import { copyText } from "../clipboard.js";
import { showToast } from "../toast.js";

// Base64 kodlama/çözme. btoa/atob sadece Latin-1 karakterleri anladığı için
// Türkçe karakterler (ç, ğ, ş...) bozulmasın diye metni önce UTF-8 baytlarına
// çeviriyoruz (TextEncoder), sonra baytları Base64'e.

export function encodeBase64(text, urlSafe = false) {
    const bytes = new TextEncoder().encode(text);
    let binary = "";

    for (const byte of bytes) {
        binary += String.fromCharCode(byte);
    }

    let result = btoa(binary);

    if (urlSafe) {
        // URL'de sorun çıkaran + / = karakterleri yerine - _ kullanılır, dolgu atılır.
        result = result.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    }

    return result;
}

export function decodeBase64(value) {
    // Boşlukları ve satır sonlarını at, URL-güvenli biçimi normale çevir.
    let clean = value.replace(/\s+/g, "").replace(/-/g, "+").replace(/_/g, "/");

    if (!/^[A-Za-z0-9+/]*=*$/.test(clean)) {
        throw new Error("Base64 dışında karakter var.");
    }

    // Dolgusu atılmış girdiyi (URL-güvenli) tamamla.
    while (clean.length % 4 !== 0) {
        clean += "=";
    }

    const binary = atob(clean);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));

    // fatal: true, geçersiz UTF-8'de sessizce "�" üretmek yerine hata verir.
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
}

const TEMPLATE = `
  <label class="field-label" for="b64-input">Girdi</label>
  <textarea class="input textarea" id="b64-input" rows="8" spellcheck="false"></textarea>

  <label class="checkbox">
    <input type="checkbox" id="b64-urlsafe"> URL-güvenli biçim (+ / yerine - _, dolgusuz)
  </label>

  <div class="button-row">
    <button type="button" class="button button-primary" id="b64-encode">Kodla</button>
    <button type="button" class="button" id="b64-decode">Çöz</button>
    <button type="button" class="button" id="b64-swap">Sonucu girdiye al</button>
    <button type="button" class="button" id="b64-copy">Kopyala</button>
    <button type="button" class="button" id="b64-clear">Temizle</button>
  </div>

  <p class="form-message" id="b64-message" aria-live="polite"></p>

  <label class="field-label" for="b64-output">Sonuç</label>
  <textarea class="input textarea" id="b64-output" rows="8" spellcheck="false" readonly></textarea>
`;

export function mount(container, signal) {
    container.innerHTML = TEMPLATE;

    const input = container.querySelector("#b64-input");
    const output = container.querySelector("#b64-output");
    const urlSafe = container.querySelector("#b64-urlsafe");
    const message = container.querySelector("#b64-message");

    function showMessage(text, stateClass = "") {
        message.textContent = text;
        message.className = `form-message ${stateClass}`;
    }

    function run(action) {
        if (input.value === "") {
            output.value = "";
            showMessage("Önce bir metin gir.", "is-error");
            return;
        }

        try {
            if (action === "encode") {
                output.value = encodeBase64(input.value, urlSafe.checked);
                showMessage("✓ Kodlandı.", "is-success");
            } else {
                output.value = decodeBase64(input.value);
                showMessage("✓ Çözüldü.", "is-success");
            }
        } catch {
            output.value = "";
            showMessage("✕ Geçerli bir Base64 metni değil ya da içindeki veri metin değil.", "is-error");
        }
    }

    container.querySelector("#b64-encode").addEventListener("click", () => run("encode"), { signal });
    container.querySelector("#b64-decode").addEventListener("click", () => run("decode"), { signal });

    container.querySelector("#b64-swap").addEventListener("click", () => {
        if (output.value === "") {
            showToast("Taşınacak sonuç yok.", "error");
            return;
        }

        input.value = output.value;
        output.value = "";
        showMessage("");
        input.focus();
    }, { signal });

    container.querySelector("#b64-copy").addEventListener("click", () => {
        if (output.value === "") {
            showToast("Kopyalanacak sonuç yok.", "error");
            return;
        }

        copyText(output.value);
    }, { signal });

    container.querySelector("#b64-clear").addEventListener("click", () => {
        input.value = "";
        output.value = "";
        showMessage("");
        input.focus();
    }, { signal });
}
