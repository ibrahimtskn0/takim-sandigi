import { copyText } from "../clipboard.js";
import { showToast } from "../toast.js";

// URL kodlama (percent-encoding). İki mod var:
// - "Parça": encodeURIComponent. Sorgu parametresi gibi tek bir değeri
//   kodlar; & = ? / gibi karakterler de kodlanır.
// - "Tam adres": encodeURI. Adresin yapısını (:// ? & =) bozmadan sadece
//   boşluk ve Türkçe karakter gibi geçersizleri kodlar.

export function encodeUrl(text, mode = "component") {
    return mode === "full" ? encodeURI(text) : encodeURIComponent(text);
}

export function decodeUrl(text, mode = "component") {
    // Formlarda boşluk "+" olarak gelir; parça modunda onu da boşluğa çevir.
    const prepared = mode === "component" ? text.replace(/\+/g, " ") : text;
    return mode === "full" ? decodeURI(prepared) : decodeURIComponent(prepared);
}

// parseQuery: bir adresin ya da "a=1&b=2" metninin sorgu parametrelerini listeler.
export function parseQuery(text) {
    const trimmed = text.trim();
    let search = trimmed;

    try {
        search = new URL(trimmed).search;
    } catch {
        const index = trimmed.indexOf("?");
        search = index >= 0 ? trimmed.slice(index) : trimmed;
    }

    return [...new URLSearchParams(search).entries()];
}

const TEMPLATE = `
  <label class="field-label" for="url-input">Girdi</label>
  <textarea class="input textarea" id="url-input" rows="5" spellcheck="false" placeholder="https://ornek.com/ara?q=çay bardağı"></textarea>

  <fieldset class="option-group">
    <legend class="field-label">Mod</legend>
    <label class="checkbox"><input type="radio" name="url-mode" value="component" checked> Parça (tek değer, encodeURIComponent)</label>
    <label class="checkbox"><input type="radio" name="url-mode" value="full"> Tam adres (encodeURI)</label>
  </fieldset>

  <div class="button-row">
    <button type="button" class="button button-primary" id="url-encode">Kodla</button>
    <button type="button" class="button" id="url-decode">Çöz</button>
    <button type="button" class="button" id="url-params">Parametreleri göster</button>
    <button type="button" class="button" id="url-copy">Kopyala</button>
    <button type="button" class="button" id="url-clear">Temizle</button>
  </div>

  <p class="form-message" id="url-message" aria-live="polite"></p>

  <label class="field-label" for="url-output">Sonuç</label>
  <textarea class="input textarea" id="url-output" rows="5" spellcheck="false" readonly></textarea>

  <div id="url-param-list"></div>
`;

export function mount(container, signal) {
    container.innerHTML = TEMPLATE;

    const input = container.querySelector("#url-input");
    const output = container.querySelector("#url-output");
    const message = container.querySelector("#url-message");
    const paramList = container.querySelector("#url-param-list");

    const mode = () => container.querySelector('input[name="url-mode"]:checked').value;

    function showMessage(text, stateClass = "") {
        message.textContent = text;
        message.className = `form-message ${stateClass}`;
    }

    function run(action) {
        paramList.replaceChildren();

        if (input.value === "") {
            output.value = "";
            showMessage("Önce bir metin gir.", "is-error");
            return;
        }

        try {
            output.value = action === "encode" ? encodeUrl(input.value, mode()) : decodeUrl(input.value, mode());
            showMessage(action === "encode" ? "✓ Kodlandı." : "✓ Çözüldü.", "is-success");
        } catch {
            output.value = "";
            showMessage("✕ Metinde bozuk bir % dizisi var (ör. %E ya da %ZZ).", "is-error");
        }
    }

    container.querySelector("#url-encode").addEventListener("click", () => run("encode"), { signal });
    container.querySelector("#url-decode").addEventListener("click", () => run("decode"), { signal });

    container.querySelector("#url-params").addEventListener("click", () => {
        const params = parseQuery(input.value);

        if (params.length === 0) {
            paramList.replaceChildren();
            showMessage("Bu metinde sorgu parametresi yok.", "is-error");
            return;
        }

        // Değerler textContent ile eklenir; girdi asla HTML olarak yorumlanmaz.
        const list = document.createElement("dl");
        list.className = "stats";

        for (const [key, value] of params) {
            const item = document.createElement("div");
            const term = document.createElement("dt");
            const desc = document.createElement("dd");
            term.textContent = key;
            desc.textContent = value;
            desc.className = "param-value";
            item.append(term, desc);
            list.append(item);
        }

        paramList.replaceChildren(list);
        showMessage(`✓ ${params.length} parametre bulundu.`, "is-success");
    }, { signal });

    container.querySelector("#url-copy").addEventListener("click", () => {
        if (output.value === "") {
            showToast("Kopyalanacak sonuç yok.", "error");
            return;
        }

        copyText(output.value);
    }, { signal });

    container.querySelector("#url-clear").addEventListener("click", () => {
        input.value = "";
        output.value = "";
        paramList.replaceChildren();
        showMessage("");
        input.focus();
    }, { signal });
}
