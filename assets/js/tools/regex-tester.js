// Regex (düzenli ifade) test aracı: deseni metne uygular, eşleşmeleri
// metnin üstünde işaretler ve yakalanan grupları listeler.

export const MAX_MATCHES = 500;

// findMatches: tüm eşleşmeleri döner. Boş eşleşmede (ör. /a*/) sonsuz
// döngüye girmemek için lastIndex elle ilerletilir.
export function findMatches(pattern, flags, text) {
    const allFlags = flags.includes("g") ? flags : flags + "g";
    const regex = new RegExp(pattern, allFlags); // geçersiz desende hata fırlatır
    const matches = [];
    let match;

    while ((match = regex.exec(text)) !== null) {
        matches.push({
            index: match.index,
            text: match[0],
            groups: match.slice(1),
            named: match.groups ? { ...match.groups } : null,
        });

        if (match[0] === "") {
            regex.lastIndex += 1;
        }

        if (matches.length >= MAX_MATCHES || !flags.includes("g")) {
            break;
        }
    }

    return matches;
}

// highlightNodes: metni, eşleşen parçalar <mark> içinde olacak şekilde DOM
// düğümlerine böler. innerHTML kullanılmaz; girdi asla HTML olarak yorumlanmaz.
function highlightNodes(text, matches) {
    const nodes = [];
    let cursor = 0;

    for (const m of matches) {
        if (m.text === "") {
            continue;
        }

        if (m.index > cursor) {
            nodes.push(document.createTextNode(text.slice(cursor, m.index)));
        }

        const mark = document.createElement("mark");
        mark.textContent = m.text;
        nodes.push(mark);
        cursor = m.index + m.text.length;
    }

    nodes.push(document.createTextNode(text.slice(cursor)));
    return nodes;
}

const FLAGS = [
    ["g", "Tümü (g)"],
    ["i", "Büyük/küçük harf fark etmez (i)"],
    ["m", "Çok satırlı (m)"],
    ["s", "Nokta satır sonunu da yakalar (s)"],
    ["u", "Unicode (u)"],
];

const TEMPLATE = `
  <label class="field-label" for="regex-pattern">Desen</label>
  <div class="input-row regex-row">
    <span class="regex-slash">/</span>
    <input class="input" id="regex-pattern" spellcheck="false" autocomplete="off" placeholder="(\\d{4})-(\\d{2})-(\\d{2})">
    <span class="regex-slash" id="regex-flag-view">/g</span>
  </div>

  <fieldset class="option-group">
    <legend class="field-label">Bayraklar</legend>
    ${FLAGS.map(([flag, label]) => `<label class="checkbox"><input type="checkbox" data-flag="${flag}" ${flag === "g" ? "checked" : ""}> ${label}</label>`).join("")}
  </fieldset>

  <label class="field-label" for="regex-text">Test metni</label>
  <textarea class="input textarea" id="regex-text" rows="8" spellcheck="false">Final tarihleri: 2026-12-28 ve 2027-01-08.</textarea>

  <p class="form-message" id="regex-message" aria-live="polite"></p>

  <h2>Önizleme</h2>
  <div class="regex-preview" id="regex-preview"></div>

  <h2>Eşleşmeler</h2>
  <ol class="regex-list" id="regex-list"></ol>
`;

export function mount(container, signal) {
    container.innerHTML = TEMPLATE;

    const pattern = container.querySelector("#regex-pattern");
    const text = container.querySelector("#regex-text");
    const message = container.querySelector("#regex-message");
    const preview = container.querySelector("#regex-preview");
    const list = container.querySelector("#regex-list");
    const flagView = container.querySelector("#regex-flag-view");

    function currentFlags() {
        return [...container.querySelectorAll("[data-flag]:checked")].map((box) => box.dataset.flag).join("");
    }

    function showMessage(textValue, stateClass = "") {
        message.textContent = textValue;
        message.className = `form-message ${stateClass}`;
    }

    function update() {
        const flags = currentFlags();
        flagView.textContent = `/${flags}`;
        pattern.removeAttribute("aria-invalid");

        if (pattern.value === "") {
            preview.replaceChildren(document.createTextNode(text.value));
            list.replaceChildren();
            showMessage("Bir desen yaz.");
            return;
        }

        let matches;

        try {
            matches = findMatches(pattern.value, flags, text.value);
        } catch (error) {
            pattern.setAttribute("aria-invalid", "true");
            preview.replaceChildren(document.createTextNode(text.value));
            list.replaceChildren();
            showMessage(`✕ Geçersiz desen: ${error.message}`, "is-error");
            return;
        }

        preview.replaceChildren(...highlightNodes(text.value, matches));

        const items = matches.map((m) => {
            const item = document.createElement("li");
            const head = document.createElement("code");
            head.textContent = m.text === "" ? "(boş eşleşme)" : m.text;
            item.append(head, document.createTextNode(` · konum ${m.index}`));

            const groups = m.named
                ? Object.entries(m.named).map(([name, value]) => `${name}: ${value ?? "-"}`)
                : m.groups.map((value, i) => `$${i + 1}: ${value ?? "-"}`);

            if (groups.length > 0) {
                const small = document.createElement("div");
                small.className = "regex-groups";
                small.textContent = groups.join("   ");
                item.append(small);
            }

            return item;
        });

        list.replaceChildren(...items);

        if (matches.length === 0) {
            showMessage("Eşleşme yok.", "is-error");
        } else {
            const more = matches.length >= MAX_MATCHES ? ` (ilk ${MAX_MATCHES} gösteriliyor)` : "";
            showMessage(`✓ ${matches.length} eşleşme${more}.`, "is-success");
        }
    }

    container.addEventListener("input", update, { signal });
    update();
}
