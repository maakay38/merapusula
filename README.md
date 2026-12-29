# MeraPusula — Akıllı Balık Avlama Rehberi · V5.3 WEB Edition

Mehmet Akif AKAY'ın kıyı balıkçılığı uygulamasının web sürümü. Doğru mera. Doğru zaman. Bilinçli av. Kurulum gerektirmeyen, Türkçe, mobil uyumlu HTML/CSS/JavaScript uygulaması.

## GitHub Pages ile ücretsiz yayın

1. GitHub hesabınızda **sahil-deniz** adında yeni **Public** repository açın.
2. ZIP'i açın. Dosyaları ve assets klasörünü, **index.html doğrudan repository kökünde** olacak şekilde yükleyin. .nojekyll dosyasını da ekleyin (statik dosyalar).
3. Settings > Pages > Build and deployment > Source: Deploy from a branch.
4. Branch: main, folder: /(root), Save.
5. Pages dağıtımı başarılı olduğunda GitHub'ın gösterdiği bağlantıyı açın. Örneğin hesabınız maakay38 ise https://maakay38.github.io/merapusula/

Güncelleme için aynı repository üzerinde değiştirdiğiniz dosyaları commit edin. Bu paket kaynak kodudur; EXE ve Python kurulumu gerektirmez. Test dosyaları yayın için zorunlu değildir.

## Yerel kullanım

ZIP'i açın. Klasörde terminal açıp `python -m http.server 8000` çalıştırın. Tarayıcıda http://localhost:8000 adresini açın. ES modüllerinden dolayı index.html dosyasını çift tıklamak yerine HTTP sunucu kullanın.

## Veri kaynakları

- Hava: Open-Meteo Forecast API (https://open-meteo.com/en/docs)
- Deniz: Open-Meteo Marine API (https://open-meteo.com/en/docs/marine-weather-api)
- Harita: Leaflet 1.9.4, OpenStreetMap katkıcıları (https://www.openstreetmap.org/copyright)
- Resmi deniz uyarıları: https://pirireis.mgm.gov.tr/deniz-uyarilari
- Windy harita bağlantısı: harici görüntüleme; Windy Point Forecast ücretli anahtarı kullanılmaz.

Open-Meteo ücretsiz uç noktaları ticari olmayan kullanım ve kullanım sınırlarına tabidir; halka açık yoğun kullanımda şartları ve kapasiteyi kontrol edin (https://open-meteo.com/en/terms). Harita ve tahmin için internet gerekir. Eksik deniz verisi sıfır dalga olarak değerlendirilmez. Deniz modeli yakın açık deniz hücresini temsil edebilir; Boğaz/kıyı koşulları yerinde farklıdır. Puanlar güvenlik eşiği ve tahmin koşullarına dayalıdır, av başarısı veya güvenliğin garantisi değildir.

## Özellikler ve veri saklama

168 kıyı referansı, özel harita koordinatı, saatlik tahminler, av radarı, akıllı av analizi, skor, deniz analizi, favoriler, balık ansiklopedisi, av malzemeleri, av günlüğü ve kontrol listesi. V5.0 ve öncesinde favori, envanter ve günlük kayıtları tarayıcı localStorage alanında kalır; sunucuya veya GitHub'a gönderilmez. Tarayıcı verileri silinirse kayıtlar silinebilir. Masaüstü V2.2 SQLite/kayıtları otomatik taşınmaz. Günlük ve tahmin CSV dışa aktarımı var. Kullanılan koordinat harita ve tahmin servislerine gönderilir. Mevzuat bilgileri önceki sürümden taşınmıştır ve canlı mevzuat sorgusu değildir.

## Test

`node --test test_model.mjs` ile model birim testlerini çalıştırabilirsiniz.


## V4.2 Korunaklı Mera Bulucu

Referans kıyının çevresindeki meraları seçilen tarih/saat ve süre boyunca karşılaştırır. En çok 8 noktanın Open-Meteo verisi çekilir; rüzgâr, hamle, dalga ve yağışın azami değerleri, risk durumu ve bazı referansların yaklaşık kıyı yönü kullanılır. Yüksek risk ve eksik veriler puanlanmaz; kıyı yönü güvenlik eşiğini düşürmez. Karşılaştırma puanı gerçek fiziki korunaklılık veya güvenlik ölçümü değildir; kıyı referansları, yerel yapılar ve av izinleri yerinde kontrol edilmelidir.


## V4.3 Balık Göç ve Av Takvimi

Mevcut 45 tür için 12 aylık takvim; 18 türde bilimsel/tarihsel bölgesel kayıt, diğerlerinde açık veri yok işareti. Göç, üreme, sığ kıyı örnekleri, tarihsel kayıtlar ve amatör av zaman yasakları ayrı gösterilir. Yasal süreler katalogdaki 6/2 ve 2026/26 güncel kayıtları üzerinden gün bazında kontrol edilir; tam/kısmi ay ayrılır. Üreme, yasak veya uygulamanın hedef önerisi vermediği türler aylık hedef adaylarından çıkarılır. Mevsimsel kayıtlar canlı balık konumu ya da gelecekte geçerli av izni değildir. Tür sayısı ve takvim kaynakları migration.js içinde bulunabilir.


## V4.4 · Akıllı Jig ve Yem Danışmanı

- Hedef tür, yöntem, çalışma derinliği, rüzgâr, yerel/model akıntısı, kamışın atar aralığı ve tartılmış ek yük ile başlangıç gramajı hesaplanır.
- Üst atarın %90'ı ihtiyatlı planlama tavanıdır. Şamandıra taşıma kapasitesi farklıdır; yalnız tartılmış toplam kontrol edilir. Kıyı modeli ve örnek gramajlar kesin saha ölçümü veya güvenlik garantisi değildir.
- Yerel berraklık ve gün ışığı ile renk/siluet seçenekleri; yem formu ve sunum. Yüksek riskli, kapalı dönem veya hedeflenmeyen türlerde öneri durdurulur.
- Open-Meteo ve EMODnet mevcut ücretsiz veri kaynaklarıdır; gramaj kuralları uygulama içi başlangıç aralıklarıdır. `node test_jig.mjs` ile doğrulanır.


## V4.5 · Müsilaj ve Kirlilik Radarı

- Marmara ve diğer seçili kıyılarda yerel fotoğraflı saha gözlemleri; harita, 1 km yakınlık ve 24 saat/7 gün filtreleri, JSON yedekleme (en çok 30 kayıt, V5.1 itibarıyla özel hesapta). Kayıtlar çevrimiçi paylaşılmaz veya otomatik ihbar edilmez.
- Open-Meteo geçmiş model yağışı: son 24/72 tamamlanmış saat; eksik saat varsa toplam yok. Yağış, kirlilik veya müsilaj ölçümü değildir. 10/20 mm dikkat eşikleri uygulama içi bağlamdır, bilimsel kirlilik sınırı değildir.
- Ciddi şüphe bildiriminde avı erteleme ve ALO 181/resmi kaynak bağlantıları; kayıt yokluğu temiz su anlamına gelmez. Hava ve Deniz ile Akıllı Av Analizi ekranlarında ayrı yerel gözlem uyarısı.
- `node test_pollution.mjs` ile hesaplama testleri.


## V4.6 · Yasaklı Av Bölgeleri Haritası

- 6/2 Tebliğ (2024/21), 2025/12 ve 16.09.2026 tarihli 2026/26 değişikliği. Marmara ve yakın Ege'deki dört koordinatlı poligon; Gökçeada kıyı referansı ve iki Boğaz trafik şeridi hatırlatması (şerit geometrisi yoktur).
- Nokta-poligon kontrolü ve 250 m uygulama yakınlık uyarısı (hukuki tampon değildir); haritada çakışma olmaması av izni değildir. Yasak alanlarda av analizi, jig ve saatlik skor durdurulur; radar ve korunaklı mera önerilerinden çıkarılır.
- Tür/tarih/boy/adet bilgileri, 2026 Çizelge 1 korunan türler, kullanıcının bildirdiği yüzme alanı, liman, askeri alan ve trafik şeridi koşulları. Sınırlar tam kapsayıcı değildir, resmi kaynaklar kontrol edilmeli. Mevzuat verileri resmi kaynaklarla ayrıca kontrol edilmelidir.

## V5.0 · Balıkçı Topluluğu ve Canlı Av Raporları

- Ücretsiz GitHub Issues tabanlı gerçek rapor akışı. GitHub hesabı gerekir; uygulamaya şifre veya API token verilmez. Rapor paylaşımı GitHub üzerinde son kullanıcı onayı ile gerçekleşir. GitHub raporları onaylanmadan önce de herkese açıktır.
- Varsayılan geniş bölge, isteğe bağlı hazır mera adı; kesin koordinat, favoriler veya GPS gönderilmez. Av günü/zamanı, tür, takım, yem, hava/su gözlemi, sonuç ve boş av bildirimi. Fotoğraf GitHub ekranında eklenir; yalnız GitHub user-attachments görsel bağlantısı gösterilir.
- Moderasyon: Issues > ilgili rapor > içeriği kontrol et > av-raporu-onayli etiketi. İş akışı ilk raporda iki etiketi kurar; düzenlenen/yeniden açılan raporların onay etiketi kaldırılır. Actions > Av raporu moderasyonu > Run workflow ile etiketleri önceden oluşturabilirsiniz. Onayı kaldırmak veya Issue’yu kapatmak akıştan kaldırır; GitHub üzerindeki açık veri silinmiş olmaz. Moderasyon iş akışı kısa süreli asenkron gecikmeye tabidir.
- En yeni 100 açık onaylı Issue, filtreler ve rapor sayıları; tarayıcı 5 dakikada bir yeniler. GitHub anonim API IP başına 60 istek/saat sınırı vardır. Erişim hatasında akış gizlenir. Kişisel beyan, bilimsel ölçüm veya av garantisi değildir. V4.7 Av TV entegrasyonu yapılmadı.


## V5.1 · Üyelik ve misafir modu (canlı Firebase)

GitHub Pages statik barındırır; gerçek kayıt için ayrı Firebase Spark projesi gereklidir. Ücretsiz kota sınırları geçerlidir. Üyeler profil kullanıcı adı belirler; oturum e-posta ve şifreyle açılır; e-posta doğrulaması ve şifre sıfırlama desteklenir. Firebase hesabı dışındaki kişilere hiçbir şifre gönderilmez. Uygulama şifreyi saklamaz. SDK oturum verisini tarayıcı oturumunda tutar.

1. Firebase Console https://console.firebase.google.com/ üzerinde yeni ücretsiz proje oluşturun (Analytics şart değil; ödeme planına geçmeyin).
2. Add app > Web app ile ekleyin. Web public yapılandırmasındaki apiKey, authDomain, projectId, appId alanlarını account-config.js içindeki firebaseConfig nesnesine girin. Admin/servis hesabı özel anahtarını ASLA paylaşmayın.
3. Authentication > Sign-in method > Email/Password etkinleştirin. Settings > Authorized domains > maakay38.github.io ekleyin. Şifre ilkesini en az 10 karakter olarak ayarlayın.
4. Firestore Database > Create database > Standard edition, Production mode. Rules ekranına firestore.rules içeriğini bütünüyle yapıştırın ve Publish. Alternatif: Firebase CLI ile bu yeni projeye firestore.rules dağıtımı (firebase deploy --only firestore:rules).
5. Kullanıcı kaydı, doğrulama bağlantısı, giriş, kayıt, başka hesap ile erişim reddi ve çıkışı test edin. Gerçek doğrulama yapılmadan main dalına almayın.

Üyelerin favori meraları, özel koordinatları, malzemeleri, günlükleri, saha notları ve kontrol listesi /users/{uid}/lists altında saklanır. Fotoğraflı kirlilik kayıtları da özel hesaba gönderilir, kamuya açılmaz. Kurallar yalnız doğrulanmış kendi UID'sine izin verir. Parçalı kayıtlar atomik transaction ile güncellenir; başka cihaz değiştirirse yeniden yükle uyarısı. Misafirler hava, deniz, yasak bölge bilgileri ve Av TV’yi görüntüler. Kişisel kayıtlar ve diğer üye modülleri giriş gerektirir. Eski localStorage kayıtları otomatik aktarılmaz; hesap ekranında yalnız boş listelere açık onayla aktarılabilir. Eski kopyalar silinmez. V5.0 topluluk paylaşımı GitHub üzerinde ayrıca açık rapor olarak kalır.


### Google ile giriş
Authentication > Sign-in method > Add new provider > Google > Enable > Project support email seçin > Save. GitHub Pages alan adı yetkili olmalı. Google girişi popup kullanır; e-posta doğrulanmışsa Firestore erişimi aynı UID kuralıyla devam eder. Farklı Google e-postası ayrı hesap olabilir. Hesap çakışması otomatik veri aktarımı yapmaz. E-posta/şifre, doğrulama ve misafir modları korunur.

V5.1 son kontrol: hesap değişimlerinde kişisel seçim, tarama ve ekipman önbellekleri temizlenir. Test ortamındaki security-check.html gerçek Firebase izinlerini geçici kayıtlar ve sentetik başka UID ile sınar; kişisel listeleri değiştirmez.


## V5.2 — Kararlılık ve kullanıcı deneyimi

- Harita kaydırma/yakınlaştırma sırasında renk ölçeğinin yüksekliği sabit; bölgesel rüzgâr yüklenirken tüm haritaya nokta verisi çizilmez. Hareket bitince istek 650 ms gecikmeli, eski istekler iptal edilir.
- Kayıt dışa aktarma ve yeniden doğrulama ile hesap/özel listeleri silme. Üçüncü taraf paylaşımları ve eski yerel kayıtlar kapsam dışı.
- Gizlilik ve veri kullanımı sayfası yalnız teknik bilgilendirmedir; resmi aydınlatma ve özel destek kanalı ayrıca tamamlanacaktır.
- Çevrimdışı ve 60 dakikadan eski tahmin bilgisi; npm test tüm mevcut test dosyalarını çalıştırır.
- V5.1'in özel listeler için Firebase Cloud Firestore sistemi korunur; önceki localStorage açıklamaları yalnız eski sürümler için geçerlidir.

## V5.3 — MeraPusula marka geçişi

Yeni marka adı, vektör pusula/balık amblemi, favicon, sayfa başlıkları, marka sloganı ve gizlilik ekranı. Önceki GitHub Pages adresi, Firebase projesi, hesap kimlikleri, kişisel kayıt formatları, topluluk deposu ve tüm V5.2 işlevleri korunmuştur. SVG amblem onaylanan görselin web için yeniden çizilmiş sürümüdür.


## V5.6 — Firebase topluluk raporları

GitHub hesabı gerekmez. Mevcut Spark projesinde güvenli rapor kaydı ve yönetici onayı için [kurulum ve kabul testleri](V56_FIREBASE_SETUP.md) uygulanmalıdır. Eski raporlar otomatik taşınmaz.
