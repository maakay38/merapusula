# V5.6 – Firebase topluluk kurulumu

Ücretli Blaze planına geçmeyin. Mevcut sahil-deniz projesi (Spark) ve mevcut Firestore veritabanı kullanılacaktır.

## Firebase kurulumu (yayın öncesi)
1. Firebase Console → sahil-deniz → Firestore Database → Rules. Mevcut kuralları yedekleyin; farklı ek kurallar varsa korunmaları için karşılaştırın.
2. Bu sürümün firestore.rules dosyasındaki **bütün** kuralları yayınlayın. Eski kişisel liste kuralları dosyada korunmuştur. Test mode kullanmayın.
3. Authentication → Users bölümünde yönetici olacak doğrulanmış hesabın UID değerini bulun.
4. Firestore Database → Data → Start collection: **communityAdmins**. Document ID: yalnız o hesabın UID değeri (otomatik ID değil). Field: **enabled**, type: **boolean**, value: **true**. Save. Bu koleksiyon yalnız Firebase konsolundan yönetilir. Yönetici yetkisini geri almak için enabled = false yapın veya belgeyi silin.
5. Uygulamayı yayınlayın, iki farklı doğrulanmış üyeyle ve misafir olarak aşağıdaki kontrolleri gerçekleştirin.

## Kabul testleri
- Misafir topluluğa erişemiyor; Av TV ve hava/deniz açık.
- Üye raporu fotoğrafsız ve fotoğraflı kaydediyor; Raporlarım'da onay bekliyor; diğer üye bekleyen raporu göremiyor.
- Yönetici onaylıyor; iki üye akışta görüyor.
- Rapor sahibi düzenliyor; tekrar bekleyen durumuna düşüyor; diğer üye artık göremiyor.
- Yönetici reddediyor; gerekçe sahibine görünüyor. Sahibi raporu silebiliyor.
- Farklı UID ile düzenleme, silme, yönetici atama ve onay verme sunucuda reddediliyor.
- Eski kişisel listeler ve 12/12 üyelik güvenliği testi yeniden çalıştırılıyor.
- Hesap silme, topluluk raporlarını ve özel listeleri sunucudan siliyor; hata yaşanırsa hesap silinmiyor. Diğer cihazlardan çıkış yapın.
- Firebase → Firestore → Usage sekmesinde ücretsiz kota izleniyor.

Her fotoğraf istemcide JPEG olarak yeniden kodlanıp 120.000 karakter ile sınırlandırılır. Cloud Storage kullanılmaz. Rapor sorguları görünüm başına en çok 100 belge döndürür; bunlar av tarihine göre sıralanır. Bu sınır büyüyen topluluk için ileride sayfalama ile genişletilebilir. Eski GitHub raporları otomatik aktarılmaz; varsa manuel ve izinli aktarım gerekir.
