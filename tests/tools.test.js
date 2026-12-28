// Araçların hesap yapan saf fonksiyonları için testler.
// Çalıştırmak için: npm test   (ya da: node --test tests/*.test.js)
// Tarayıcı gerekmez; DOM kullanan mount() fonksiyonları test edilmez.
import { test } from "node:test";
import assert from "node:assert/strict";

import { encodeBase64, decodeBase64 } from "../assets/js/tools/base64.js";
import { encodeUrl, decodeUrl, parseQuery } from "../assets/js/tools/url-encoder.js";
import { uuidV4, generateUuids, UUID_PATTERN } from "../assets/js/tools/uuid-generator.js";
import { parseTimestamp, toUnix, relativeText, toLocalInputValue } from "../assets/js/tools/timestamp-converter.js";
import { findMatches, MAX_MATCHES } from "../assets/js/tools/regex-tester.js";
import { markdownToHtml, safeUrl, escapeHtml } from "../assets/js/tools/markdown-preview.js";
import { tools } from "../assets/js/tools-data.js";

test("Base64: Türkçe karakterler gidip gelir", () => {
    const text = "Çağrı şöyle dedi: ığüş İ";
    assert.equal(decodeBase64(encodeBase64(text)), text);
    assert.equal(encodeBase64("merhaba"), "bWVyaGFiYQ==");
});

test("Base64: URL-güvenli biçim ve hatalı girdi", () => {
    const safe = encodeBase64("??>>", true);
    assert.ok(!/[+/=]/.test(safe));
    assert.equal(decodeBase64(safe), "??>>");
    assert.equal(decodeBase64("bWVy\naGFi YQ"), "merhaba"); // boşluk ve dolgusuz
    assert.throws(() => decodeBase64("!!!"));
    assert.throws(() => decodeBase64("/w==")); // geçersiz UTF-8
});

test("URL: parça ve tam adres modları", () => {
    assert.equal(encodeUrl("çay & şeker"), "%C3%A7ay%20%26%20%C5%9Feker");
    assert.equal(encodeUrl("https://a.com/ara?q=çay bardağı", "full"), "https://a.com/ara?q=%C3%A7ay%20barda%C4%9F%C4%B1");
    assert.equal(decodeUrl("%C3%A7ay+bardagi"), "çay bardagi");
    assert.throws(() => decodeUrl("%E"));
});

test("URL: sorgu parametreleri", () => {
    assert.deepEqual(parseQuery("https://a.com/x?q=%C3%A7ay&sayfa=2"), [["q", "çay"], ["sayfa", "2"]]);
    assert.deepEqual(parseQuery("a=1&b=iki"), [["a", "1"], ["b", "iki"]]);
    assert.deepEqual(parseQuery("https://a.com/sayfa"), []);
});

test("UUID: v4 biçimi, benzersizlik ve sınırlar", () => {
    assert.match(uuidV4(), UUID_PATTERN);
    const list = generateUuids(100);
    assert.equal(new Set(list).size, 100);
    assert.equal(generateUuids(500).length, 100);
    assert.equal(generateUuids(0).length, 1);
    const [upper] = generateUuids(1, { upper: true, noDashes: true });
    assert.match(upper, /^[0-9A-F]{32}$/);
});

test("Zaman damgası: saniye / milisaniye ayrımı", () => {
    const s = parseTimestamp("1767225600");
    assert.equal(s.unit, "s");
    assert.equal(s.date.toISOString(), "2026-01-01T00:00:00.000Z");
    const ms = parseTimestamp("1767225600000");
    assert.equal(ms.unit, "ms");
    assert.equal(ms.date.toISOString(), "2026-01-01T00:00:00.000Z");
    assert.equal(parseTimestamp("abc"), null);
    assert.equal(parseTimestamp(""), null);
    assert.deepEqual(toUnix(new Date("2026-01-01T00:00:01.500Z")), { seconds: 1767225601, millis: 1767225601500 });
});

test("Zaman damgası: göreli metin ve tarih girdisi", () => {
    const now = new Date("2026-12-28T12:00:00Z");
    assert.equal(relativeText(new Date("2026-12-25T12:00:00Z"), now), "3 gün önce");
    assert.equal(relativeText(new Date("2026-12-28T14:00:00Z"), now), "2 saat sonra");
    assert.match(toLocalInputValue(new Date(2026, 0, 2, 3, 4, 5)), /^2026-01-02T03:04:05$/);
});

test("Regex: eşleşmeler ve gruplar", () => {
    const m = findMatches("(\\d{4})-(\\d{2})", "g", "2026-12 ve 2027-01");
    assert.equal(m.length, 2);
    assert.deepEqual(m[1].groups, ["2027", "01"]);
    assert.equal(m[1].index, 11);
    const named = findMatches("(?<yil>\\d{4})", "", "yıl 2026, 2027");
    assert.equal(named.length, 1); // g yoksa ilk eşleşmede durur
    assert.equal(named[0].named.yil, "2026");
    assert.throws(() => findMatches("(", "g", "x"));
});

test("Regex: boş eşleşmede sonsuz döngü yok, üst sınır var", () => {
    assert.equal(findMatches("a*", "g", "bbb").length, 4);
    assert.equal(findMatches(".", "g", "x".repeat(2000)).length, MAX_MATCHES);
});

test("Markdown: temel öğeler", () => {
    const html = markdownToHtml("# Başlık\n\n**kalın** ve *italik* `kod`\n\n- a\n- b\n\n1. bir\n\n> alıntı\n\n---\n\n```\nx < y\n```");
    assert.match(html, /<h1>Başlık<\/h1>/);
    assert.match(html, /<strong>kalın<\/strong> ve <em>italik<\/em> <code>kod<\/code>/);
    assert.match(html, /<ul><li>a<\/li><li>b<\/li><\/ul>/);
    assert.match(html, /<ol><li>bir<\/li><\/ol>/);
    assert.match(html, /<blockquote><p>alıntı<\/p><\/blockquote>/);
    assert.match(html, /<hr>/);
    assert.match(html, /<pre><code>x &lt; y<\/code><\/pre>/);
});

test("Markdown: HTML ve tehlikeli bağlantılar çalışmaz", () => {
    const html = markdownToHtml('<script>alert(1)</script> <img src=x onerror=alert(1)>\n\n[tıkla](javascript:alert(1)) [ok](https://a.com) [x](\u0001javascript:alert(1))');
    assert.ok(!html.includes("<script"));
    assert.ok(!html.includes("<img"));
    assert.ok(!/href="[^"]*javascript/i.test(html));
    assert.match(html, /<a href="https:\/\/a\.com"/);
    assert.equal(safeUrl("JaVaScRiPt:alert(1)"), null);
    assert.equal(safeUrl("\u0001javascript:x"), null);
    assert.equal(safeUrl("java\tscript:x"), null);
    assert.equal(escapeHtml(`"'<>&`), "&quot;&#39;&lt;&gt;&amp;");
    // Satır içi kod içindeki yıldızlar kalın yapılmaz.
    assert.match(markdownToHtml("`a**b**c`"), /<code>a\*\*b\*\*c<\/code>/);
});

test("Araç listesi: kimlikler benzersiz, her aracın modülü yükleniyor", async () => {
    const ids = tools.map((t) => t.id);
    assert.equal(new Set(ids).size, ids.length);
    for (const tool of tools) {
        if (["qr"].includes(tool.id)) continue; // vendor kütüphanesi tarayıcı ister
        const mod = await tool.load();
        assert.equal(typeof mod.mount, "function", `${tool.id} mount() dışa aktarmalı`);
    }
});
