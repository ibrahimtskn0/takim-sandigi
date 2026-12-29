# Takım Sandığı

Yazılımcıların ve günlük bilgisayar kullanıcılarının ihtiyaç duyduğu pratik araçları tek, sade ve modern bir web uygulamasında toplayan ücretsiz bir platform.

Reklam, üyelik veya ücretli özellik yoktur. Tüm işlemler tarayıcıda yapılır; girilen hiçbir veri bir sunucuya gönderilmez.

**Canlı demo:** https://ibrahimtskn0.github.io/takim-sandigi/

**Geliştiren:** İbrahim Taşkın
**Ders:** İnternet Programcılığı-I, Kayseri Üniversitesi Teknik Bilimler M.Y.O.

## Kullanılan teknolojiler

- HTML5
- CSS3 (CSS değişkenleri, Grid, Flexbox, media query'ler)
- Vanilla JavaScript (ES modülleri, dinamik `import()`)
- Web Crypto API (`crypto.getRandomValues`, `crypto.randomUUID`)
- TextEncoder/TextDecoder ve Intl API
- Canvas API ve Clipboard API

Framework veya backend kullanılmamıştır. Testler için Node.js'in kendi test aracı (`node --test`) kullanılır; ek paket gerekmez.

## Araçlar

| Araç | Açıklama |
|---|---|
| JSON Biçimlendirici | JSON verisini doğrular, girintili biçimlendirir veya tek satıra küçültür. |
| CSS Gradient Oluşturucu | İki renk, renk konumları ve açıyla canlı önizlemeli `linear-gradient` kodu üretir. |
| Metin Araçları | Kelime, karakter ve satır sayar; büyük/küçük harf ve başlık biçimine dönüştürür, fazla boşlukları temizler. |
| Şifre Oluşturucu | Seçilen karakter türleri ve uzunlukla güvenli rastgele şifre üretir, şifre gücünü gösterir. |
| QR Kod Oluşturucu | Metin veya bağlantıdan taranabilir QR kod oluşturur ve PNG olarak indirir. |
| Renk Dönüştürücü | HEX, RGB ve HSL biçimleri arasında anlık dönüşüm yapar. |
| Base64 Kodlayıcı | Metni Base64'e kodlar ya da çözer; Türkçe karakterleri UTF-8 olarak doğru işler, URL-güvenli biçimi destekler. |
| URL Kodlayıcı | Tek bir değeri ya da tam adresi kodlar/çözer, sorgu parametrelerini listeler. |
| UUID Oluşturucu | 1-100 arası rastgele UUID (v4) üretir; büyük harf ve tiresiz seçenekleri var. |
| Zaman Damgası Dönüştürücü | Unix zaman damgası (saniye ya da milisaniye) ile yerel tarih, UTC ve "3 gün önce" gibi göreli zaman arasında dönüşüm yapar. |
| Regex Test Aracı | Düzenli ifadeyi bayraklarıyla birlikte metinde dener, eşleşmeleri işaretler ve yakalanan grupları gösterir. |
| Markdown Önizleme | Markdown metnini yazarken canlı önizler ve HTML çıktısını kopyalar. Girilen HTML çalıştırılmaz. |

## Öne çıkan özellikler

- **Tek sayfa uygulaması (SPA):** Hash tabanlı router ile araçlar arasında sayfa yenilenmeden geçilir. Tarayıcının geri/ileri düğmeleri ve doğrudan bağlantılar (örneğin `#/json`) çalışır.
- **İhtiyaç anında yükleme:** Her aracın kodu yalnızca o araç açıldığında indirilir.
- **Kaynak temizliği:** Araç değiştirildiğinde önceki aracın olay dinleyicileri `AbortController` ile kaldırılır.
- **Koyu ve açık tema:** Tercih `localStorage` ile saklanır.
- **Tasarım:** Göktürk turkuazı ve Asya bozkırının doğa renklerinden esinlenen palet, buzlu cam kartlar.
- **Responsive:** Mobil, tablet ve masaüstü uyumlu; mobilde açılır menü.
- **Erişilebilirlik:** Anlamlı HTML etiketleri, form etiketleri, ARIA öznitelikleri, klavye ile gezinme, belirgin odak çerçevesi ve hareket azaltma tercihine uyum.
- **Güvenlik:** Kullanıcı girdisi HTML olarak eklenmez (`textContent` ve `.value` kullanılır); şifreler kaydedilmez ve gönderilmez.

## Yerel ortamda çalıştırma

Uygulama JavaScript modülleri kullandığı için `index.html` dosyasına çift tıklayarak açıldığında çalışmaz; bir yerel sunucu gerekir.

1. Projeyi Visual Studio Code ile aç.
2. **Live Server** eklentisini kur.
3. `index.html` dosyasına sağ tıklayıp **Open with Live Server** seçeneğini seç.

### Testler

Araçların hesap yapan kısımları (Base64, URL, UUID, zaman damgası, regex, Markdown) için testler `tests/` klasöründe. Node.js 20+ yüklüyse:

```bash
npm test
```

### Yayına alma (GitHub Pages)

`.github/workflows/pages.yml`, main dalına her gönderimde testleri çalıştırır ve geçerse siteyi GitHub Pages'e yükler. İlk sefer için repo ayarlarında **Settings > Pages > Source: GitHub Actions** seçilmelidir.

## Dosya yapısı

```text
takim-sandigi/
├── index.html
├── README.md
├── package.json               Sadece "npm test" için
├── tests/                     Araç testleri
├── .github/workflows/         GitHub Pages yayını
└── assets/
    ├── css/
    │   ├── style.css          Renk değişkenleri ve temel stiller
    │   ├── layout.css         Sayfa düzeni ve mobil menü
    │   ├── components.css     Düğme, form ve bildirim stilleri
    │   ├── tools.css          Araçlara özel stiller
    │   └── effects.css        Buzlu cam ve görsel efektler
    ├── js/
    │   ├── app.js             Uygulamayı başlatır
    │   ├── router.js          Hash tabanlı yönlendirme
    │   ├── tools-data.js      Tüm araçların listesi
    │   ├── navigation.js      Yan menü
    │   ├── home.js            Ana sayfa ve araç arama
    │   ├── views.js           Araç ve "bulunamadı" ekranları
    │   ├── menu.js            Mobil menü davranışı
    │   ├── theme.js           Tema değiştirme
    │   ├── storage.js         Güvenli localStorage işlemleri
    │   ├── toast.js           Bildirimler
    │   ├── clipboard.js       Panoya kopyalama
    │   ├── utils.js           Ortak yardımcı fonksiyonlar
    │   └── tools/             Her aracın kendi modülü
    └── vendor/
        └── qrcode.js          QR kod kütüphanesi
```

## Üçüncü taraf kütüphaneler

| Kütüphane | Sürüm | Lisans | Kullanım amacı |
|---|---|---|---|
| [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) (Kazuhiko Arase) | 1.4.4 | MIT | QR kod verisinin hesaplanması |

Kütüphane proje içinde (`assets/vendor/`) bulunur; QR kod oluşturmak için internet bağlantısı gerekmez. Çizim ve PNG indirme işlemi uygulamanın kendi kodu ile Canvas API üzerinden yapılır.

## Bilinen sınırlamalar

- Uygulama yerel bir sunucu olmadan çalışmaz.
- Panoya kopyalama yalnızca güvenli bağlamlarda (`localhost` veya `https`) çalışır.
- Gradient oluşturucu şimdilik iki renkle sınırlıdır.
- QR kod en fazla birkaç bin karakterlik metin taşıyabilir; daha uzun metinlerde uyarı gösterilir.
- JSON hata açıklaması tarayıcıdan geldiği için çoğu tarayıcıda İngilizcedir.
- Açık tema seçiliyken sayfa yenilendiğinde çok kısa süre koyu tema görünebilir.
- Favori araçlar özelliği bu sürümde yoktur.
- Markdown önizleme temel öğeleri destekler; tablo, iç içe liste ve resim yoktur.
- Regex test aracı aşırı karmaşık bir desende (felaket geri izleme) tarayıcı sekmesini bir süre dondurabilir; en fazla 500 eşleşme gösterilir.

## Gelecekte eklenebilecekler

- Favori araçlar
- Gradient oluşturucuda ikiden fazla renk
- CSS box-shadow oluşturucu
- Çevrimdışı çalışma (PWA)
- Markdown önizlemede tablo desteği