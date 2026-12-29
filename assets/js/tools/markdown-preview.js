import { copyText } from "../clipboard.js";

// Küçük bir Markdown dönüştürücü. Güvenlik için önce TÜM metin HTML'den
// arındırılır (escapeHtml), sonra sadece bizim ürettiğimiz etiketler eklenir.
// Kullanıcının yazdığı <script> gibi bir şey ekranda metin olarak görünür,
// asla çalışmaz. Bağlantılarda yalnızca http, https, mailto ve # kabul edilir.
//
// Desteklenenler: # başlıklar, **kalın**, *italik*, ~~üstü çizili~~, `kod`,
// ``` kod blokları, - ve 1. listeler, > alıntı, [bağlantı](adres), --- çizgi.

export function escapeHtml(text) {
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

// safeUrl: escapeHtml'den geçmiş adresi kontrol eder; javascript: gibi
// tehlikeli şemaları reddeder.
export function safeUrl(url) {
    // Tarayıcılar adresin başındaki kontrol karakterlerini ve içindeki
    // sekme/satır sonlarını yok sayar ("\u0001javascript:" çalışır). Aynısını
    // biz de yapıp öyle kontrol ediyoruz.
    const trimmed = url.replace(/[\t\n\r]/g, "").replace(/^[\u0000-\u0020]+/, "").trim();

    if (/^(https?:|mailto:|#|\/|\.\/)/i.test(trimmed)) {
        return trimmed;
    }

    if (!/^[a-z][a-z0-9+.-]*:/i.test(trimmed)) {
        return trimmed; // şemasız göreli adres (ör. "sayfa.html")
    }

    return null;
}

function inline(text) {
    // Satır içi kodları önce yer tutucuya alıyoruz ki içlerindeki * ya da _
    // işaretleri kalın/italik olarak yorumlanmasın.
    const codes = [];
    let html = text.replace(/[\uE000\uE001]/g, "").replace(/`([^`]+)`/g, (_, code) => {
        codes.push(code);
        return `\uE000${codes.length - 1}\uE001`;
    });

    html = html
        .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (match, label, url) => {
            const safe = safeUrl(url);
            return safe === null ? label : `<a href="${safe}" target="_blank" rel="noopener noreferrer">${label}</a>`;
        })
        .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
        .replace(/__([^_]+)__/g, "<strong>$1</strong>")
        .replace(/\*([^*]+)\*/g, "<em>$1</em>")
        .replace(/(^|[^\w])_([^_]+)_(?!\w)/g, "$1<em>$2</em>")
        .replace(/~~([^~]+)~~/g, "<del>$1</del>");

    return html.replace(/\uE000(\d+)\uE001/g, (_, i) => `<code>${codes[Number(i)] ?? ""}</code>`);
}

export function markdownToHtml(markdown) {
    const lines = escapeHtml(markdown.replace(/\r\n?/g, "\n")).split("\n");
    const out = [];
    let paragraph = [];
    let list = null; // { tag: "ul" | "ol", items: [] }
    let quote = [];

    const flushParagraph = () => {
        if (paragraph.length) {
            out.push(`<p>${inline(paragraph.join(" "))}</p>`);
            paragraph = [];
        }
    };
    const flushList = () => {
        if (list) {
            out.push(`<${list.tag}>${list.items.map((item) => `<li>${inline(item)}</li>`).join("")}</${list.tag}>`);
            list = null;
        }
    };
    const flushQuote = () => {
        if (quote.length) {
            out.push(`<blockquote>${markdownToHtmlEscaped(quote)}</blockquote>`);
            quote = [];
        }
    };
    const flushAll = () => {
        flushParagraph();
        flushList();
        flushQuote();
    };

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];

        // ``` kod bloğu: kapanana kadar satırları olduğu gibi al.
        if (/^```/.test(line)) {
            flushAll();
            const code = [];
            i++;
            while (i < lines.length && !/^```/.test(lines[i])) {
                code.push(lines[i]);
                i++;
            }
            out.push(`<pre><code>${code.join("\n")}</code></pre>`);
            continue;
        }

        if (/^&gt;\s?/.test(line)) {
            flushParagraph();
            flushList();
            quote.push(line.replace(/^&gt;\s?/, ""));
            continue;
        }
        flushQuote();

        if (line.trim() === "") {
            flushParagraph();
            flushList();
            continue;
        }

        const heading = line.match(/^(#{1,6})\s+(.*)$/);
        if (heading) {
            flushAll();
            const level = heading[1].length;
            out.push(`<h${level}>${inline(heading[2])}</h${level}>`);
            continue;
        }

        if (/^(\*\s*\*\s*\*|-\s*-\s*-|_\s*_\s*_)[\s*_-]*$/.test(line.trim())) {
            flushAll();
            out.push("<hr>");
            continue;
        }

        const bullet = line.match(/^\s*[-*+]\s+(.*)$/);
        const numbered = line.match(/^\s*\d+[.)]\s+(.*)$/);
        if (bullet || numbered) {
            flushParagraph();
            const tag = bullet ? "ul" : "ol";
            if (list && list.tag !== tag) {
                flushList();
            }
            list = list || { tag, items: [] };
            list.items.push((bullet || numbered)[1]);
            continue;
        }

        flushList();
        paragraph.push(line.trim());
    }

    flushAll();
    return out.join("\n");
}

// Alıntı içi satırlar zaten kaçışlı; tekrar kaçışlamadan dönüştürmek için.
function markdownToHtmlEscaped(lines) {
    const unescaped = lines.join("\n")
        .replace(/&#39;/g, "'")
        .replace(/&quot;/g, '"')
        .replace(/&gt;/g, ">")
        .replace(/&lt;/g, "<")
        .replace(/&amp;/g, "&");
    return markdownToHtml(unescaped);
}

const SAMPLE = `# Takım Sandığı

Bu bir **Markdown** önizlemesi. *İtalik*, ~~üstü çizili~~ ve \`satır içi kod\` desteklenir.

## Liste
- Base64
- URL kodlama
- [GitHub](https://github.com/ibrahimtskn0/takim-sandigi)

1. Yaz
2. Önizle
3. Kopyala

> Alıntılar da olur.

\`\`\`
console.log("merhaba");
\`\`\`
`;

const TEMPLATE = `
  <div class="markdown-layout">
    <div>
      <label class="field-label" for="md-input">Markdown</label>
      <textarea class="input textarea" id="md-input" rows="18" spellcheck="false"></textarea>
    </div>
    <div>
      <span class="field-label">Önizleme</span>
      <div class="markdown-preview" id="md-preview"></div>
    </div>
  </div>
  <div class="button-row">
    <button type="button" class="button" id="md-copy-html">HTML'i kopyala</button>
    <button type="button" class="button" id="md-clear">Temizle</button>
  </div>
`;

export function mount(container, signal) {
    container.innerHTML = TEMPLATE;

    const input = container.querySelector("#md-input");
    const preview = container.querySelector("#md-preview");

    function render() {
        // markdownToHtml girdiyi önce kaçışladığı için burada innerHTML güvenli.
        preview.innerHTML = markdownToHtml(input.value);
    }

    input.addEventListener("input", render, { signal });
    container.querySelector("#md-copy-html").addEventListener("click", () => copyText(markdownToHtml(input.value)), { signal });
    container.querySelector("#md-clear").addEventListener("click", () => {
        input.value = "";
        render();
        input.focus();
    }, { signal });

    input.value = SAMPLE;
    render();
}
