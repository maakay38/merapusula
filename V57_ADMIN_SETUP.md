# V5.7 Yönetim paneli – kurulum
1. Mevcut Firestore kurallarını yedekleyin. Bu sürüm sadece memberDirectory koleksiyonunu ekler; communityAdmins, communityReports ve kullanıcı listeleri değişmez.
2. firestore.rules dosyasını Firebase sahil-deniz (MeraPusula) projesinde Firestore (default) > Rules ekranına yapıştırıp Publish edin.
3. Canlı sürüm yayımlanınca mevcut yönetici hesabıyla yeniden giriş yapın. Üstte Yönetim Paneli görünür. Üyeler ekranı doğrulanmış girişlerle dolacaktır.
4. Başka bir doğrulanmış hesapla giriş yapın; yönetici paneli görünmemeli. Yönetici hesabıyla dizinde ad/e-posta görünmeli. Başka hesapların özel av günlükleri/favori/koordinatlarına erişim olmamalı.
5. Topluluk raporu gönderme, onaylama, reddetme ve yayından kaldırmayı iki hesapla kontrol edin. 
6. Authentication'daki bütün üyeler (henüz doğrulanmamışlar dahil) yönetici Firebase konsolu bağlantısından görüntülenir. Tarayıcı içine Admin SDK veya servis hesabı anahtarı konulmaz. Eski üyeler yeniden giriş yaptıkça dizine eklenir.
7. Hesap uygulamadan silinirse dizin de silinir. Firebase konsolunda harici olarak silinmiş hesaba ait dizin belgesi varsa manuel temizlenmelidir.

Özel av günlükleri, favoriler, takım ve özel koordinatlar yalnız hesap sahibine ait kalır. Yönetici rolü yalnız communityAdmins koleksiyonunda mevcut UID ve enabled:true ile tanımlanır. Program kullanıcı hesabını silme veya devre dışı bırakma yetkisi vermez; Firebase konsolunda yetkili yönetici bu işlemleri ayrıca yapabilir.
