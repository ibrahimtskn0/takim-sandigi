import { copyText } from "../clipboard.js";

// Unix zaman damgası (1970-01-01 UTC'den bu yana geçen saniye ya da
// milisaniye) ile okunabilir tarih arasında dönüşüm.

// 13 haneli (ve üstü) sayıları milisaniye, daha kısalarını saniye sayarız.
// 9999999999 saniye 2286 yılına denk geldiği için bu ayrım güvenli.
export function parseTimestamp(value) {
    const text = String(value).trim();

    if (!/^-?\d+(\.\d+)?$/.test(text)) {
        return null;
    }

    const number = Number(text);
    const isMillis = Math.abs(number) >= 1e12;
    const date = new Date(isMillis ? number : number * 1000);

    if (Number.isNaN(date.getTime())) {
        return null;
    }

    return { date, unit: isMillis ? "ms" : "s" };
}

export function toUnix(date) {
    const ms = date.getTime();
    return { seconds: Math.floor(ms / 1000), millis: ms };
}

// relativeText: "3 gün önce", "2 saat sonra" gibi.
export function relativeText(date, now = new Date()) {
    const diff = (date.getTime() - now.getTime()) / 1000;
    const units = [
        ["year", 31536000],
        ["month", 2592000],
        ["week", 604800],
        ["day", 86400],
        ["hour", 3600],
        ["minute", 60],
        ["second", 1],
    ];
    const formatter = new Intl.RelativeTimeFormat("tr", { numeric: "auto" });

    for (const [unit, seconds] of units) {
        if (Math.abs(diff) >= seconds || unit === "second") {
            return formatter.format(Math.round(diff / seconds), unit);
        }
    }

    return "";
}

// datetime-local girdisinin istediği "YYYY-MM-DDTHH:MM:SS" biçimi (yerel saat).
export function toLocalInputValue(date) {
    const pad = (n) => String(n).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

const TEMPLATE = `
  <dl class="stats">
    <div><dt>Şu an (saniye)</dt><dd id="ts-now-s">-</dd></div>
    <div><dt>Şu an (milisaniye)</dt><dd id="ts-now-ms">-</dd></div>
  </dl>

  <h2>Zaman damgasından tarihe</h2>
  <label class="field-label" for="ts-input">Unix zaman damgası (saniye ya da milisaniye)</label>
  <div class="input-row">
    <input class="input" id="ts-input" inputmode="numeric" spellcheck="false" autocomplete="off" placeholder="1767225600">
    <button type="button" class="button" id="ts-use-now">Şimdi</button>
  </div>
  <p class="form-message" id="ts-message" aria-live="polite"></p>
  <dl class="stats" id="ts-result"></dl>

  <h2>Tarihten zaman damgasına</h2>
  <label class="field-label" for="ts-date">Tarih ve saat (senin saat diliminde)</label>
  <div class="input-row">
    <input class="input" type="datetime-local" step="1" id="ts-date">
  </div>
  <dl class="stats" id="ts-date-result"></dl>
`;

export function mount(container, signal) {
    container.innerHTML = TEMPLATE;

    const nowS = container.querySelector("#ts-now-s");
    const nowMs = container.querySelector("#ts-now-ms");
    const input = container.querySelector("#ts-input");
    const message = container.querySelector("#ts-message");
    const result = container.querySelector("#ts-result");
    const dateInput = container.querySelector("#ts-date");
    const dateResult = container.querySelector("#ts-date-result");

    // Tıklanınca değeri kopyalayan küçük bir bilgi kartı.
    function statCard(label, value) {
        const item = document.createElement("div");
        const term = document.createElement("dt");
        const desc = document.createElement("dd");
        const button = document.createElement("button");
        term.textContent = label;
        button.type = "button";
        button.className = "copy-value";
        button.textContent = value;
        button.title = "Kopyala";
        button.addEventListener("click", () => copyText(String(value)));
        desc.append(button);
        item.append(term, desc);
        return item;
    }

    function tick() {
        const { seconds, millis } = toUnix(new Date());
        nowS.textContent = seconds;
        nowMs.textContent = millis;
    }

    function convertTimestamp() {
        const parsed = parseTimestamp(input.value);

        if (input.value.trim() === "") {
            message.textContent = "";
            result.replaceChildren();
            return;
        }

        if (!parsed) {
            message.textContent = "✕ Sadece rakam gir. Örnek: 1767225600";
            message.className = "form-message is-error";
            result.replaceChildren();
            return;
        }

        const { date, unit } = parsed;
        message.textContent = `✓ ${unit === "ms" ? "Milisaniye" : "Saniye"} olarak okundu.`;
        message.className = "form-message is-success";
        result.replaceChildren(
            statCard("Yerel saat", date.toLocaleString("tr-TR", { dateStyle: "full", timeStyle: "medium" })),
            statCard("UTC (ISO 8601)", date.toISOString()),
            statCard("Göreli", relativeText(date))
        );
    }

    function convertDate() {
        if (!dateInput.value) {
            dateResult.replaceChildren();
            return;
        }

        const date = new Date(dateInput.value);
        const { seconds, millis } = toUnix(date);
        dateResult.replaceChildren(
            statCard("Saniye", seconds),
            statCard("Milisaniye", millis),
            statCard("UTC (ISO 8601)", date.toISOString())
        );
    }

    input.addEventListener("input", convertTimestamp, { signal });
    dateInput.addEventListener("input", convertDate, { signal });
    container.querySelector("#ts-use-now").addEventListener("click", () => {
        input.value = toUnix(new Date()).seconds;
        convertTimestamp();
    }, { signal });

    // Saat her saniye güncellenir; araç değişince (signal) durdurulur.
    tick();
    const timer = setInterval(tick, 1000);
    signal.addEventListener("abort", () => clearInterval(timer));

    dateInput.value = toLocalInputValue(new Date());
    convertDate();
}
