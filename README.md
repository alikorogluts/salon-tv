![Salon TV](docs/cover.svg)

# Salon TV

[![Remote and launcher](https://github.com/alikorogluts/salon-tv/actions/workflows/ci.yml/badge.svg)](https://github.com/alikorogluts/salon-tv/actions/workflows/ci.yml)

Samsung TV için kumandayla gezilebilen bir ana ekran ve aynı ağdaki telefon veya Mac üzerinden çalışan bir web kumandası. İki bileşen birbirinden bağımsız çalışır.

**Sürüm 1.5.1** · Samsung UE49K6500 · Tizen 2.4 · Node.js 22.4+

[Kurulum](docs/kurulum.md) · [Sertifika sorunları](docs/sertifika.md) · [Değişiklikler](CHANGELOG.md)


## Uygulama ekranları

Gerçek kaynak kodundan yerel tarayıcıda alınan görüntüler. Kumanda fiziksel TV'ye bağlanmadan, TV başlatıcısı ise tarayıcı önizlemesinde gösterilmiştir.

**Web kumandası**

[![Salon TV web kumandası](docs/screenshots/web-remote.jpg)](docs/screenshots/web-remote.jpg)

**TV ana ekranı**

[![Salon TV başlatıcısı](docs/screenshots/tv-launcher.jpg)](docs/screenshots/tv-launcher.jpg)

## Hızlı başlangıç

```sh
git clone https://github.com/alikorogluts/salon-tv.git
cd salon-tv
npm start
```

Mac’te [kumandayı aç](http://127.0.0.1:8731/), ayarlardan TV’nin IP adresini kontrol et ve **Bağlan** düğmesine bas. TV sorarsa bağlantıya izin ver. Telefonda kullanmak için aynı Wi-Fi ağına bağlan ve **Telefonda aç** bölümündeki QR kodu okut. Çalışma zamanında npm paketi yüklemek gerekmez.

| Bileşen | Nasıl kullanılır |
| --- | --- |
| Web kumandası | Telefon için kaydırma, sayı ve medya tuşları. Bilgisayar için klavye kısayolları ve metin girişi. |
| Salon TV | 12 kısayol, favori sabitleme, son seçimi hatırlama, saat ve tarih. Yalnızca yüklü uygulamalar başlatılabilir. |
| Kumanda QR | İlk sırada ↑ → → → OK ile kodu aç. Aynı Wi-Fi ağında telefon kamerasıyla okut ve Bağlan’a dokun. Geri ile kapat. |
| Hava ve sistem | İlk sıradan ↑ → → OK ile Akçaabat tahmini ve cihaz özelliklerini aç. Geri ile kapat. |
| Mac uygulaması | Swift başlatıcı yerel sunucuyu açar. Chrome ile deneysel görüntü aktarımı sessizdir ve yaklaşık 5–7 kare/sn çalışır. |
| Açılış takibi | Mac açıkken ağdaki güç değişimini izleyip TV’ye bir açma isteği yollar. Ağ kesintisi de açılış gibi algılanabilir. |

## Salon 1.5

**Cep sürümü** için ev ağındaki kumandadan Çevrimdışı kumanda → Tek dosya indir’i seç. Salon-Cep.html dosyasını yerel JavaScript ve WebSocket destekleyen bir tarayıcıyla aç. Mac kapalıyken aynı Wi-Fi üzerinden TV IP’sine doğrudan bağlanır. IP değişirse ayarlardan güncelle. Dosya önizleyicisi kısıtlıysa aşağıdaki PWA yöntemini kullan. Depolama izni yoksa tercihler yalnız geçerli oturumda saklanır.

## Salon 1.4

### Telefonda yerel kurulum

1. Mac’te `npm run phone` ve ardından `npm start` çalıştır. Aynı Wi-Fi ağındaki telefonda kumandanın **Çevrimdışı kumanda** bölümünden Salon-Telefon.zip paketini indir ve çıkart.
2. Telefonda yerel sunucu çalıştırabilen bir Python 3 ortamında `phone.py` dosyasını çalıştır. Yanındaki web klasörünü koru. iPhone’da arka plan kısıtlamaları sunucuyu durdurabilir.
3. Aynı telefonda http://127.0.0.1:8732/ adresini aç. Safari → Paylaş → Ana Ekrana Ekle veya Android Chrome → Ana ekrana ekle yolunu izle. Simgeyi ilk kez yardımcı açıkken başlat. **Çevrimdışı hazır** yazısını kontrol et.
4. Yardımcıyı kapatıp tekrar açmayı dene. Önbellek silinirse ikinci adımdan tekrarla. Güncelleme için yeni paketi aynı adreste çalıştırıp kumandayı kapat ve yeniden aç.

TV komutları aynı ağda doğrudan WebSocket ile gönderilir. Tarayıcı yerel ağ izni isteyebilir veya şifresiz ws bağlantısını engelleyebilir. Ev ağındaki HTTP sayfası tek başına çevrimdışı kurulum sağlamaz. Alternatif olarak telefonda güvenilen ve Mac adresiyle eşleşen TLS sertifikası varsa `SALON_TLS_DIR` ile cert.pem ve key.pem dizinini tanımlayarak 8733 portunu kullanabilirsin. Özel anahtarı proje dışında tut.

### TV ve performans

- **TV’yi otomatik bul** ile SSDP üzerinden aynı alt ağdaki UE49K6500 aranır. Tek eşleşme olduğunda bağlantı yeniden denenebilir. Mac sunucusu veya telefondaki yardımcı açık olmalı. Multicast engellenirse IP adresini elle gir.
- **Düzenle → Ekran koruyucu** varsayılan olarak beş dakika sonra hareketli saati gösterir. İlk tuş ekranı uyandırır. TV uygulaması arka planda videoyu ve dönemsel işleri durdurur.
- **Hava ve sistem** yaklaşık ilk çizim süresini ve destekleniyorsa JS belleğini gösterir. Mac sunucusunun hazır olma süresi, işlem belleği ve ortalama CPU değeri ayrı ölçülür.
- Mac kumandası özel GitHub deposunun kararlı vX.Y.Z etiketlerini altı saatte bir kontrol eder. Git erişimi gerekir. Yeni sürüm bildirimi kurulum başlatmaz.
- UE49K6500 üzerinde **Sistem → Uzman Ayarları → Son Uygulamayı Otomatik Çalıştır** seçeneğini açıp Salon açıkken TV’yi kapatarak dene. [Samsung başlangıç ayarı](https://www.samsung.com/ae/support/tv-audio-video/how-to-activate-or-deactivate-the-smart-hub/) uygulamaya ve modele bağlıdır. [Geliştirici paketinin](https://developer.samsung.com/smarttv/develop/faq/application-testing.html) güç döngüsünden sonra kalıcılığını kontrol et. Gerekirse Mac’te TV-Acilis.command çalıştır.

## Salon 1.3

- **TV → Düzenle** üzerinden gün batımı, otomatik renk tonu veya sessiz şömine döngüsü seç. Sol ve sağ tuşları ayarı değiştirir. Geri ile çık. Saat, tarih ve hava durumunu gizleyebilir, uygulamaları yeniden sıralayabilirsin. Sıralama sabitlemeyi kaldırır.
- **Hava ve sistem → Sağ** ile Cloudflare üzerinden yaklaşık 2 MB indirerek hız ve ilk HTTP isteğinin süresini ölç. Sonuç yaklaşık bir değerdir. Depolama ve ağ bilgileri Tizen desteğine bağlıdır.
- **Kumanda → Fare** alanında sol tık seçim, sağ tık geri, tekerlek dikey gezinme sağlar. İmleç desteklenmiyorsa yön moduna geç.
- **TV → Modlar** ile sesi beş kademe azalt veya seçili uygulamayı ses tercihiyle aç. Uyku sayacı 15, 30 veya 60 dakika sonunda kapatma komutu gönderir. Sekme açık, cihaz uyanık ve TV bağlı kalmalıdır. Bağlantı kesilirse sayaç iptal edilir.
- **Konuş** bölümünde Türkçe ses tanıma, yazma veya klavye diktesi kullan. Tarayıcı ses tanıma sağlayıcısına ses iletebilir. Yerel HTTP üzerinden telefonda doğrudan mikrofon kullanılamayabilir.
- **Mac’ten medya** ile bir JPEG, PNG veya MP4 paylaş. Dosya en fazla 128 MB olabilir. Rastgele oturum adresine yalnızca seçili TV IP’si ve yerel bilgisayar erişebilir. Bellekte tutulan paylaşım 30 dakikada sona erer. TV tarayıcısının dosya biçimini desteklemesi gerekir.

## Geliştirme

| Komut | Çıktı |
| --- | --- |
| `npm run preview` | Tarayıcıda açılabilen `build/Salon-TV-Onizleme.html`. Yön tuşları, Enter ve Esc ile gezin. |
| `npm run build:mac` | Xcode Command Line Tools ile yerel imzalı `build/Salon.app` |
| `npm test` | Başlatıcı, açılış algılama, QR, yerel ağ erişimi ve görüntü aktarımı testleri. macOS, zsh ve aktif bir özel ağ gerekir. |
| `./TV-Kur.command` | Samsung TV profiliyle imzalama, kurulum ve çalıştırma |
| `./TV-Acilis.command` | Mac üzerinden açılış takibi |

**Donanım durumu** · Tarayıcı ve Mac testleri tamamlandı. UE49K6500 üzerinde 1.4.0 kurulumu SDB ile doğrulandı. Kullanıcı, kumandayla kapatıp açtığında Salon’un Mac takibi olmadan geri geldiğini doğruladı. Salon Smart Hub’ı değiştirmez.

## Git ile güncelleme

```sh
git pull --ff-only
npm test
npm run build:mac
```

Mac uygulamasını yeniden aç. Web kumandasını Terminal’den kullanıyorsan sunucuyu yeniden başlat. TV kodu değiştiğinde aynı yazar sertifikasıyla `./TV-Kur.command` çalıştır. Git güncellemesi televizyona otomatik yükleme yapmaz.

## Ağ ve gizlilik

Kumanda, TV’nin 8001 numaralı WebSocket bağlantısını kullanır. Yerel sunucu 8731 portunda HTTP üzerinden çalışır. Yalnızca güvendiğin ev ağında kullan ve modemden port açma. Ekran paylaşımında hassas içerik gösterme. Samsung sertifikalarını ve anahtarlarını Git dışında yedekle.

Akçaabat tahmini için [Open-Meteo](https://open-meteo.com/) kullanılır. QR kod üretimi Kazuhiko Arase’nin [QRCode](QRCode/) koduna dayanır. Arka planı yeniden üretmek için Python, Pillow ve NumPy ile proje kökünde `python3 scripts/landscape.py` çalıştırılabilir.
