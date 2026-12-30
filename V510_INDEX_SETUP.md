# V5.10 · Av raporları tarih indeksleri
Mevcut Firestore güvenlik kurallarını değiştirmeyin. V5.10 tarih sıralaması ve sayfalama için şu üç birleşik indeksi kullanır:

Firebase projesi MeraPusula (sahil-deniz) → Firestore Database → Indexes → Composite → Create index.
Her üçünde de Collection ID: communityReports; Query scope: Collection.

| İndeks | Alan 1 | Alan 2 |
| --- | --- | --- |
| 1 | status – Ascending | date – Descending |
| 2 | status – Ascending | date – Ascending |
| 3 | ownerUid – Ascending | date – Descending |

İndekslerin Enabled durumuna gelmesini bekleyin. Uygulamayı yenileyin. İndeksler henüz hazır olmasa da önceki en fazla 100 kayıtlık okuma çalışır ve geçici sıralama etiketi görünür; bu geçici liste küresel tarih sıralaması değildir. İndeksler hazır olduğunda gerçek tarih sırası, 25 kayıtlık sayfalama ve son 90 gün varsayılanı devreye girer. Bölge/tür/sonuç filtreleri yüklenen kayıtlar üzerinde çalışır. Rapor görseli yalnız düğmeye basıldığında açılır. 
