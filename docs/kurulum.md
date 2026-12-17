# Salon
Apple Silicon Mac'te Node.js 22.4+ ile build/Salon.app dosyasını aç. Tarayıcıda kumanda açılır. Alternatif olarak Salon.command veya proje klasöründe node server.cjs çalışır. Aynı anda tek sunucu kullan. Mac uygulaması açtığı sunucuyu ⌘Q ile, Terminal ise Control+C ile kapatır. Mac uykuya geçerse telefon sayfayı yeniden yükleyemez.

Mac adresi http://127.0.0.1:8731/ ile başlar. Telefonda aynı Wi-Fi üzerinden Telefonda aç düğmesindeki QR kodunu okut. Küçük ekranlarda bu düğme TV sekmesindedir. Safari paylaş menüsünden Ana Ekrana Ekle seçilebilir. Her cihaz TV'ye doğrudan bağlanır. Bağlan'a bas ve istenirse TV'de izin ver. Ayarlar simgesinden TV IP adresini değiştirebilirsin. TV kapalıyken Wi-Fi bağlantısı kurulamayabilir.

Yön tuşları, Enter, Escape, H, M, +, -, rakamlar, Page Up/Down, boşluk ve P kumanda sekmesi odaktayken çalışır. TV'ye yaz özelliği için TV'de metin alanını aç. Parola girme. Farklı uygulamalar bazı komutları desteklemeyebilir. Güç komutu onay ister. Telefonun Kaydırma modunda dokunmak OK gönderir.

Mac'te Chrome üzerinden Ekranı yansıt ile sadece istediğin pencereyi seç. TV tarayıcısına görüntü adresi açma talebi gider. 720p'ye kadar, yaklaşık 5–7 kare/sn, ses yok. TV tarayıcısı adresi açmazsa paylaşımı durdur. Gizli içerik gösterme. Aynı ev ağında şifresiz HTTP ve WebSocket kullanılır. Modemden port açma. Görüntü bellekte tutulur ve durdurma işlemiyle oturum kapanır. Başka bir ağda kullanma.

TV klasöründeki web uygulaması ayrı bir başlatıcıdır. Mac kumandasını kullanmak için gerekmez. Samsung Certificate Extension ve bu TV'nin DUID bilgisiyle oluşturulan Samsung TV dağıtıcı sertifikası gerekir. Tizen Studio'da cihaz kurulum izni verildikten sonra TV-Kur.command ile imzalanıp yüklenebilir. Hedef UE49K6500, 192.168.1.12. Yerleşik Smart Hub veya sistem yazılımı değişmez. Uygulama başlangıç gecikmesini düzeltmeyi garanti etmez. Kurulumdan sonra geliştirici modunu kapatabilirsin.

Geliştirme için Ayrı test sunucusuyla npm test ile ağ testlerini çalıştır. Bu test geçici bir paylaşım oturumu başlatıp kapatır. QRCode bileşeni npm ile gelen qrcode-terminal içindeki Kazuhiko Arase QRCode kodudur. Lisanslar QRCode dizinindedir.

## TV açılışı
TV-Kur.command, kurulumdan sonra uygulamanın listede olduğunu kontrol eder ve çalıştırma isteği gönderir. İmza profilini Samsung TV için oluştur ve Tizen Studio'da bu TV'ye kurulum izni ver. Mac üzerinde Node.js 22.4 veya daha yeni bir sürüm kullan.
TV-Acilis.command, kurulumdan sonra ayrı bir oturumda açılış takibini yeniden başlatır. Mac uyanık, aynı ağda ve komut çalışıyor olmalı. En az dört başarısız kontrolün ardından iki olumlu kontrolde tek bir açma isteği iletir. TV'nin ağ servisi beklemede de açık kalırsa açılış algılanmayabilir. Wi-Fi kopması da açılış sayılabilir. TV izin sorabilir. Kalıcı macOS giriş öğesi eklenmez. Başlangıçta SDB üzerinden bağlı UE49K6500 varsa SDB kullanılır. Bu yöntemde geliştirici modu ve Mac bağlantısı açık kalmalıdır. Aksi halde ağ üzerinden WebSocket yöntemi denenir. TV kapalıyken SDB yöntemini seçmek için node acilis.cjs 192.168.1.12 --sdb çalıştır. UE49K6500 üzerinde son uygulamayı otomatik çalıştırma ayarıyla kumandadan kapatıp açma testi başarılı oldu. Elektrik kesintisi sonrası açılış test edilmedi.

## Salon TV kumandası
Sağ ve sol ile uygulamayı seç, OK ile aç. Aşağı ile ikinci sıraya, yukarı ile ilk sıraya geç. İlk sıradayken yukarıya veya ikinci sıradayken aşağıya basarak işlem düğmelerine ulaş. Sağ ve OK ile favorini başa sabitle. Geri ile listeye dön. Listede Geri uygulamadan çıkar. Bilgisayardaki önizlemede OK için Enter, Geri için Esc kullan. Kısayolların çalışması için ilgili uygulamanın TV'de yüklü ve hizmetin kullanılabilir olması gerekir.

## Hava ve sistem
İlk sırada ↑ → → OK ile açılır. Akçaabat merkez tahmini için Open-Meteo (https://open-meteo.com/) kullanılır. Konum sabit, cihazın konumu istenmez. Tahmin uygulama açıkken yarım saatte bir yenilenir. İnternet kesilirse en fazla 6 saatlik kayıtlı veri gösterilir. OK ile yenile, Geri ile kapat. Sistem bilgileri cihazın desteklediği ölçüde okunur.

## TV’de Kumanda QR
QR kod Mac’in kurulum anındaki yerel IP adresini içerir. Telefon, Mac ve TV aynı güvenilir ağda olmalı. Mac’te Salon çalışırken ilk uygulama sırasında ↑ → → → OK ile paneli aç. Kodu okut, telefonda Bağlan’a bas ve TV izin isterse onayla. Mac’in IP adresi değişirse kodu yeniden üretmek için TV-Kur.command ile güncelle veya Mac’te Telefonda aç düğmesini kullan. QR sunucusu dışarıdan çağrılmaz.
