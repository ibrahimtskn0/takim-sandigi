export const tools = [
    {
        id: "json",
        name: "JSON Biçimlendirici",
        description: "JSON verisini doğrular, biçimlendirir ve küçültür.",
        category: "Geliştirici",
        load: () => import("./tools/json-formatter.js"),
    },
    {
        id: "gradient",
        name: "CSS Gradient Oluşturucu",
        description: "Canlı önizlemeyle CSS gradient kodu üretir.",
        category: "Tasarım",
        load: () => import("./tools/gradient-generator.js")
    },
    {
        id: "text",
        name: "Metin Araçları",
        description: "Metni sayar, dönüştürür ve temizler.",
        category: "Metin ve Paylaşım",
        load: () => import("./tools/text-toolkit.js")
    },
    {
        id: "password",
        name: "Şifre Oluşturucu",
        description: "Tarayıcında güvenli ve rastgele şifreler üretir.",
        category: "Geliştirici",
        load: () => import("./tools/password-generator.js")
    },
    {
        id: "qr",
        name: "QR Kod Oluşturucu",
        description: "Metin veya bağlantıdan QR kod oluşturur.",
        category: "Metin ve Paylaşım",
        load: () => import("./tools/qr-generator.js")
    },
    {
        id: "color",
        name: "Renk Dönüştürücü",
        description: "HEX, RGB ve HSL biçimleri arasında dönüşüm yapar.",
        category: "Tasarım",
        load: () => import("./tools/color-converter.js")
    },
    {
        id: "base64",
        name: "Base64 Kodlayıcı",
        description: "Metni Base64'e kodlar ya da Base64'ü çözer; Türkçe karakterleri bozmaz.",
        category: "Geliştirici",
        load: () => import("./tools/base64.js")
    },
    {
        id: "url",
        name: "URL Kodlayıcı",
        description: "Adresleri ve parametreleri kodlar, çözer; sorgu parametrelerini listeler.",
        category: "Geliştirici",
        load: () => import("./tools/url-encoder.js")
    },
    {
        id: "uuid",
        name: "UUID Oluşturucu",
        description: "Tek tıkla bir ya da çok sayıda rastgele UUID (v4) üretir.",
        category: "Geliştirici",
        load: () => import("./tools/uuid-generator.js")
    },
    {
        id: "timestamp",
        name: "Zaman Damgası Dönüştürücü",
        description: "Unix zaman damgası ile okunabilir tarih arasında dönüşüm yapar.",
        category: "Geliştirici",
        load: () => import("./tools/timestamp-converter.js")
    },
    {
        id: "regex",
        name: "Regex Test Aracı",
        description: "Düzenli ifadeyi metinde dener, eşleşmeleri ve grupları gösterir.",
        category: "Geliştirici",
        load: () => import("./tools/regex-tester.js")
    },
    {
        id: "markdown",
        name: "Markdown Önizleme",
        description: "Markdown metnini yazarken canlı olarak önizler, HTML'ini verir.",
        category: "Metin ve Paylaşım",
        load: () => import("./tools/markdown-preview.js")
    },
];
