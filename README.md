![Salon TV](docs/cover.svg)

# Salon TV

Samsung TV için kumandayla gezilebilen bir ana ekran ve aynı ağdaki telefon veya Mac üzerinden çalışan bir web kumandası. İki bileşen birbirinden bağımsız çalışır.

**Sürüm 1.3.0** · Samsung UE49K6500 · Tizen 2.4 · Node.js 22.4+

[Kurulum](docs/kurulum.md) · [Sertifika sorunları](docs/sertifika.md) · [Değişiklikler](CHANGELOG.md)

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

**Donanım durumu** · Tarayıcı ve Mac testleri tamamlandı. UE49K6500 üzerinde imzalı kurulum ve SDB ile başlatma doğrulandı. Güç döngüsü testi bekliyor. Salon Smart Hub’ı değiştirmez.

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
