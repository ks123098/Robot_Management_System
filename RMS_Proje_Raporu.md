# RMS (Robot Management System) Proje Raporu

## 1. Projenin Temel Amacı
**RMS (Robot Management System)**, endüstriyel ortamlarda çalışan Otonom Mobil Robotların (AMR) ve Otomatik Depolama ve Geri Alma Sistemlerinin (ASRS) merkezi bir platform üzerinden izlenmesini, yönetilmesini ve koordine edilmesini sağlayan kapsamlı bir yönetim sistemidir.

Temel hedefleri şunlardır:
- **Filo Yönetimi:** Farklı tipteki robotların (AMR ve ASRS) tek bir arayüzden takibi.
- **Operasyonel Verimlilik:** Görevlerin (missions) robotlara en uygun şekilde dağıtılması ve süreçlerin optimize edilmesi.
- **Gerçek Zamanlı İzleme:** Robotların konumlarının, batarya durumlarının ve çalışma istatistiklerinin anlık olarak görüntülenmesi.
- **Simülasyon ve Test:** Fiziksel donanım olmadan senaryoların test edilebilmesi için dahili simülatör desteği.

## 2. Sisteme Eklenenler (Yeni Geliştirmeler)
Proje kapsamında yakın zamanda yapılan en önemli eklemeler şunlardır:

### a. Gelişmiş Görev Emri Yönetimi (Mission Order Management)
Çoklu robot koordinasyonunu sağlayan, karmaşık görev senaryolarını yönetebilen yeni bir modül eklenmiştir.

### b. Robot Simülatörü
Backend tarafında çalışan ve robotların davranışlarını (hareket, şarj, görev yapma) simüle eden bir servis entegre edilmiştir.

### c. Modern UI/UX Tasarımı
Dashboard ve diğer paneller, "dark mode" temalı, gradyan geçişli ve profesyonel grafiklere sahip modern bir arayüze kavuşturulmuştur.

## 3. Eklenenlerin İşlevleri

### Görev Emri Yönetimi (Mission Orders)
Bu modül, robotlara basit tekil görevler yerine, birbirine bağlı ve koordineli görev paketleri atamayı sağlar.
- **Sıralı (Sequential) Mod:** Robotların görevleri belli bir sırayla yapmasını sağlar (Örn: Robot A taşıma yapınca Robot B devreye girsin).
- **Paralel (Parallel) Mod:** Birden fazla robotun aynı anda görev yapmasını sağlar (Örn: Tüm filo aynı anda devriye gezsin).
- **Karma (Mixed) Mod:** Hem sıralı hem de paralel görevlerin iç içe kullanıldığı karmaşık senaryoları destekler.
- **Gruplama:** Görevler gruplara ayrılarak yönetilebilir.

### Robot Simülatörü
Fiziksel robotlara ihtiyaç duymadan yazılımın test edilmesini sağlar.
- Robotların konumlarını, batarya seviyelerini ve durumlarını (Idle, Active, Charging) sanal olarak günceller.
- Görev senaryolarının doğruluğunu test etmek için kullanılır.

## 4. Temel Bölümler ve Detaylı Açıklamaları

Proje aşağıdaki temel bölümlerden oluşmaktadır:

### A. Dashboard (Komuta Merkezi)
Sistemin genel sağlık durumunun ve operasyonel özetin görüntülendiği ana ekrandır.
- **Görünüm:** Koyu lacivert/siyah tonlarında, neon yeşil (`#00E396`) ve mavi detaylarla süslenmiş modern bir arayüz.
- **İçerik:**
  - **KPI Kartları:** Sistem Sağlığı (Health), Aktif Görev Sayısı, Filo Kullanım Oranı, Ortalama Güç Durumu.
  - **Grafikler:**
    - *Mission Activity Trend:* Tamamlanan ve başarısız görevlerin zaman çizelgesi (Area Chart).
    - *Fleet Status:* Robotların durum dağılımı (Idle, Active, Charging - Pie Chart).
    - *Hourly Throughput:* Saatlik iş hacmi (Bar Chart).
  - **Alerts (Uyarılar):** Kritik batarya seviyesi veya bakım zamanı gelen robotlar için uyarı listesi.

### B. Robots (Robot Yönetimi)
Sisteme kayıtlı tüm robotların (AMR ve ASRS) listelendiği ve detaylarının görüldüğü bölümdür.
- **Görünüm:** Robotların kartlar veya liste halinde sunulduğu, durumlarına göre renk kodları içeren bir panel.
- **İçerik:** Robot ID'si, anlık durumu, batarya seviyesi, konumu ve son aktivite zamanı.

### C. Map (Harita Görünümü - MapView/MapEditor)
Depo veya fabrika sahasının dijital ikizinin görüntülendiği alandır.
- **Görünüm:** Fabrika planı üzerinde hareket eden robot ikonları ve istasyon noktaları ile interaktif bir harita.
- **İşlev:**
  - Robotların anlık konum takibi.
  - Waypoint (hedef nokta) ve İstasyon (şarj/yükleme) tanımlamaları.
  - Harita düzenleme (duvar, engel ekleme).

### D. Mission Orders (Görev Emirleri)
Yeni görevlerin oluşturulduğu ve mevcut görevlerin takip edildiği operasyonel paneldir.
- **İşlev:** Kullanıcılar buradan sürükle-bırak veya formlar aracılığıyla robotlara görev atar. "Navigate", "Pick", "Drop", "Charge" gibi komutlar seçilir.

### E. Statistics & Reports (İstatistikler)
Sistemin geçmiş verilerinin analiz edildiği raporlama ekranıdır.
- **İşlev:** Görev tamamlama süreleri, robot verimlilikleri, enerji tüketimi gibi metriklerin detaylı grafikleri sunulur.

### F. Users & Config (Kullanıcılar ve Ayarlar)
Sisteme erişimi olan personelin yönetildiği ve sistem parametrelerinin ayarlandığı idari bölümdür.

---

## 5. Mobil Uygulama UI Tasarım Rehberi
Web yönetim panelinin mobil uygulama (Mobile App) versiyonu için aşağıdaki tasarım dili, renk kodları ve bileşen standartları kullanılacaktır. Mobil arayüz, web tarafındaki "Dark & Futuristic / Glassmorphism" temasının dokunmatik ekranlara uyarlanmış halidir.

### A. Renk Paleti (Color Palette)
Web uygulamasındaki renk kodları birebir korunarak tutarlılık sağlanmalıdır.

- **Arkaplan (Background):** Derin Lacivert/Siyah Degrade
  - `Linear Gradient`: `Top: #050b14` -> `Bottom: #0a192f`
- **Birincil Renk (Primary - Active/Success):** Neon Yeşil
  - `Hex`: `#00E396`
  - Kullanım: Aktif durumlar, onay butonları (FAB), toggle switch'ler, pozitif trendler.
- **İkincil Renk (Secondary - Info):** Neon Mavi/Cyan
  - `Hex`: `#00E5FF`
  - Kullanım: Bilgilendirme ikonları, grafik çizgileri, seçili olmayan ama önemli öğeler.
- **Uyarı (Warning):** Amber/Turuncu
  - `Hex`: `#FEB019`
  - Kullanım: Bakım uyarıları, düşük batarya ikonları.
- **Hata (Error):** Kırmızı
  - `Hex`: `#FF4560` veya `#ef4444`
  - Kullanım: Kritik hatalar, "Acil Durdurma" butonları, arızalı robotlar.
- **Kart Arkaplanları (Glassmorphism):**
  - `RGBA`: `rgba(30, 41, 59, 0.4)`
  - `Blur`: `20px` (Backdrop Filter)
  - `Border`: `1px solid rgba(255, 255, 255, 0.1)`

### B. Tipografi (Typography)
Mobil ekranlarda okunabilirlik ön planda tutulmalıdır.
- **Font Ailesi:** `Inter` veya `Roboto`.
- **Başlıklar (H1, H2):** Beyaz (`#FFFFFF`), Kalın (Bold/700), hafif gölgeli (`textShadow`).
- **Gövde Metni (Body):** Slate Gray (`#94a3b8`), Okunaklı (Regular/400 veya Medium/500).
- **Rakamlar/Veriler:** Büyük, monospaced veya belirgin (Bold), Beyaz.

### C. Temel Bileşenler (Components)

#### 1. Bottom Navigation Bar (Alt Menü)
Uygulamanın ana navigasyonu ekranın altında sabitlenmiş bir bar ile sağlanır.
- **Stil:** Glassmorphism efektli şeffaf zemin.
- **Menü Öğeleri:**
  1.  **Dashboard:** Ev ikonu (`Home`). Genel özet.
  2.  **Map:** Harita ikonu (`Map`). Canlı izleme.
  3.  **Robots:** Robot ikonu (`SmartToy`). Liste ve detaylar.
  4.  **Missions:** Liste ikonu (`Assignment`). Görev emirleri.
  5.  **Settings:** Çark ikonu (`Settings`). Profil ve ayarlar.
- **Aktif Durum:** İkon rengi `#00E396` olur ve hafifçe yukarı kalkar veya parlar.

#### 2. Dashboard Widget'ları (Kompakt Kartlar)
Web'deki büyük kartların mobile özel 2x2 Grid yapısı.
- **Tasarım:** Kareye yakın dikdörtgen kartlar.
- **İçerik Düzeni:** Sol üstte İkon, Ortada Büyük Rakam, Altta Açıklama.
- **Örnek:**
  - *Sol:* [Pil İkonu] %85 Avg Battery
  - *Sağ:* [Robot İkonu] 12/15 Active

#### 3. Robot Listesi (Card List)
- **Yapı:** Dikey kaydırılabilir (Vertical Scroll) liste.
- **Kart İçeriği:**
  - Robot Görseli/İkonu (Solda)
  - İsim ve ID (Örn: "Taşıyıcı - AMR_01")
  - Durum Badge'i (Sağ üstte: "Active", "Charging")
  - Batarya Çubuğu (Altta ince çizgi halinde)

#### 4. Harita (Mobile Map View)
- **Etkileşim:** "Pinch-to-zoom" (kıstırarak yakınlaştırma) ve "Pan" (kaydırma) hareketleri.
- **Robot Gösterimi:** Mobilde karmaşayı önlemek için robotlar daha basit ikonlarla (ok işareti veya nokta) temsil edilir. Üzerine dokununca (Tap) alttan "Bottom Sheet" açılır ve detay gösterir.

#### 5. Aksiyon Butonları (Buttons & FAB)
- **Birincil Butonlar:** Geniş, ekranı kaplayan veya ortalanmış butonlar.
  - Arkaplan: `Linear Gradient (45deg, #00E396 30%, #00b87a 90%)`.
  - Gölge: `BoxShadow: 0 4px 14px 0 rgba(0, 227, 150, 0.4)`.
  - Köşe Yuvarlaklığı: `12px` veya `16px`.
- **Floating Action Button (FAB):** Sağ altta sabit "Hızlı Görev Ekle" (+) butonu.

### D. Mobil UX Prensipleri
- **Tek Elle Erişim:** En sık kullanılan butonlar (Navigasyon, Ekleme, Onaylama) ekranın alt %40'lık diliminde yer almalıdır (Thumb Zone).
- **Karanlık Mod Uyumu:** Siyah zemin pil tasarrufu sağlar ve endüstriyel tabletlerde daha profesyonel durur.
- **Hızlı Müdahale:** Her ekranda sağ üst köşede veya menüde kolayca erişilebilir bir "Emergency Stop" (Acil Durdurma) butonu bulunmalıdır.
