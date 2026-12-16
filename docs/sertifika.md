# Samsung TV imzası

Web kumandasını ve tarayıcı önizlemesini sertifika olmadan kullanabilirsin. TV kurulumu için [Samsung TV sertifika rehberini](https://developer.samsung.com/smarttv/develop/getting-started/setting-up-sdk/creating-certificates.html) izle.

## macOS’ta boş Warning penceresi

1. Çalışmalarını kaydet. Tizen Studio, Package Manager ve Device Manager’ı kapat.
2. Terminal’de aşağıdaki komutu çalıştır. Lisansı okuyup kabul ediyorsan ekrandaki adımları tamamla.

```sh
~/tizen-studio/package-manager/package-manager-cli.bin install cert-add-on
```

3. Tizen Studio’yu yeniden aç. **Tools → Certificate Manager → + → Samsung → TV** yolunu izle. TV’nin DUID bilgisini dağıtıcı sertifikasına ekle ve Device Manager’da **Permit to install applications** seçeneğini kullan.
4. Proje kökünde `./TV-Kur.command` çalıştır. Hedef model ve ağ aralığı kurulum betiğinde sınırlandırılmıştır.

Boş uyarı tek başına nedeni açıklamaz. `~/.package-manager/install-log/package-manager/` altındaki en yeni kayıtta `MacShellRunningProgramParser` ve `Pid is not number` görünüyorsa grafik araç işlem listesini okuyamamıştır. Terminal komutu da hata verirse ilk hatayı kontrol et. Günlükleri, cihaz kimliğini ve sertifika dosyalarını depoya ekleme.
