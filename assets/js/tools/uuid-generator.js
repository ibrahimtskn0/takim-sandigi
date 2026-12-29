import { copyText } from "../clipboard.js";

// UUID v4 üretici. crypto.randomUUID sadece güvenli bağlamda (https ya da
// localhost) var; yoksa aynı standardı crypto.getRandomValues ile kendimiz
// kuruyoruz. İkisi de tarayıcının güvenli rastgele sayı kaynağını kullanır.

export function uuidV4() {
    if (typeof crypto.randomUUID === "function") {
        return crypto.randomUUID();
    }

    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    bytes[6] = (bytes[6] & 0x0f) | 0x40; // sürüm 4
    bytes[8] = (bytes[8] & 0x3f) | 0x80; // RFC 4122 varyantı

    const hex = [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("");
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function generateUuids(count, { upper = false, noDashes = false } = {}) {
    const safeCount = Math.min(Math.max(Math.trunc(count) || 1, 1), 100);
    const list = [];

    for (let i = 0; i < safeCount; i++) {
        let id = uuidV4();

        if (noDashes) {
            id = id.replace(/-/g, "");
        }

        list.push(upper ? id.toUpperCase() : id);
    }

    return list;
}

const TEMPLATE = `
  <div class="narrow">
    <label class="field-label" for="uuid-count">Kaç tane? (1-100)</label>
    <input class="input" type="number" id="uuid-count" min="1" max="100" value="5">

    <fieldset class="option-group">
      <legend class="field-label">Biçim</legend>
      <label class="checkbox"><input type="checkbox" id="uuid-upper"> Büyük harf</label>
      <label class="checkbox"><input type="checkbox" id="uuid-nodash"> Tiresiz</label>
    </fieldset>

    <div class="button-row">
      <button type="button" class="button button-primary" id="uuid-generate">Üret</button>
      <button type="button" class="button" id="uuid-copy">Hepsini kopyala</button>
    </div>
  </div>

  <label class="field-label" for="uuid-output">UUID'ler</label>
  <textarea class="input textarea password-output" id="uuid-output" rows="8" spellcheck="false" readonly></textarea>
`;

export function mount(container, signal) {
    container.innerHTML = TEMPLATE;

    const count = container.querySelector("#uuid-count");
    const upper = container.querySelector("#uuid-upper");
    const noDash = container.querySelector("#uuid-nodash");
    const output = container.querySelector("#uuid-output");

    function generate() {
        const list = generateUuids(Number(count.value), { upper: upper.checked, noDashes: noDash.checked });
        count.value = list.length;
        output.value = list.join("\n");
    }

    container.querySelector("#uuid-generate").addEventListener("click", generate, { signal });
    upper.addEventListener("change", generate, { signal });
    noDash.addEventListener("change", generate, { signal });
    container.querySelector("#uuid-copy").addEventListener("click", () => copyText(output.value), { signal });

    generate();
}
