# V5.9 — 3 saat oturum ve yaklaşık misafir sayacı
- Önce mevcut Firestore rules yedeğini alın. Yeni firestore.rules dosyasını MeraPusula (sahil-deniz) projesinde yayınlayın.
- Yeni kural sadece analytics/guestVisits belgesini ekler. Özel kayıtlar ve yönetici rolleri değişmez.
- Üye girişinden sonra sekmeyi/tarayıcıyı kapatıp açın. Aynı tarayıcıda son kimlik doğrulamasından itibaren 3 saat dolana kadar giriş isteği oluşmamalı. Süre dolunca uygulama oturumu kapatır; çıkış yap da anında kapatır. Tarayıcı depolaması engellenirse kalıcılık çalışmayabilir. Firebase giriş tokenı, uygulamanın tarayıcıda uyguladığı 3 saatlik sınırdan ayrı bir mekanizmadır.
- Misafir olarak yeni sekmede açın. Yönetici panelinden sayaç ve son kayıt zamanını kontrol edin. Aynı sekmeyi yenilemek ek sayım yapmamalı; ayrı yeni ziyaretler arasında en az 10 saniye bekleyin. Sayaç yaklaşık olup eşzamanlı ve çevrimdışı girişler sayılmayabilir. Tek belgeye 10 saniyelik sunucu sınırlaması kötüye kullanım riskini azaltır, bot engelleme garantisi değildir.
- Misafir veya normal üye sayaç değerini okuyamaz; misafir yalnız +1 ve sunucu zaman damgası yazabilir, başka alan ekleyemez veya silemez.
