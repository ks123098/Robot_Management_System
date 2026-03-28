<div align="center">

# 🤖 RMS — Robot Management System

**Otonom Mobil Robotlar için Endüstriyel Filo Yönetim Platformu**

[![Backend CI](https://github.com/ks123098/rms/actions/workflows/backend-ci.yml/badge.svg)](https://github.com/ks123098/rms/actions/workflows/backend-ci.yml)
[![Frontend CI](https://github.com/ks123098/rms/actions/workflows/frontend-ci.yml/badge.svg)](https://github.com/ks123098/rms/actions/workflows/frontend-ci.yml)
[![Python](https://img.shields.io/badge/Python-3.11-3776AB?logo=python&logoColor=white)](https://python.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.109-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

[Özellikler](#-özellikler) • [Ekran Görüntüleri](#-ekran-görüntüleri) • [Kurulum](#-kurulum) • [API Dokümantasyonu](#-api-dokümantasyonu) • [OOP Diyagramları](#-oop--mimari-diyagramları) • [Katkı](#-katkı)

</div>

---

## 📖 Proje Hakkında

RMS, fabrika ve depo ortamlarında **Otonom Mobil Robot (AMR)** filolarını merkezi olarak yönetmek için geliştirilmiş endüstriyel bir yazılım platformudur.

Gerçek zamanlı telemetri, çoklu görev koordinasyonu, interaktif harita editörü ve yerleşik robot simülatörü ile hem fiziksel donanım olmadan test edilebilir hem de üretim ortamında doğrudan kullanılabilir.

```
┌─────────────────────────────────────────┐
│     React 19 + TypeScript Frontend      │
│  Dashboard · Harita · Mission Creator   │
└──────────────────┬──────────────────────┘
                   │  REST API / JSON
┌──────────────────▼──────────────────────┐
│         FastAPI Backend                 │
│  A* Navigasyon · Planner · Simülatör   │
└──────────────────┬──────────────────────┘
                   │
┌──────────────────▼──────────────────────┐
│       SQLite · SQLAlchemy ORM           │
│       15+ tablo · JWT Auth             │
└─────────────────────────────────────────┘
```

---

## ✨ Özellikler

### 🚗 Robot Filo Yönetimi
- Tüm AMR'ların gerçek zamanlı durum, konum ve batarya takibi
- **5 robot durumu:** Idle · Active · Charging · Maintenance · Error
- Telemetri geçmişi ve trend grafikleri

### 📋 Mission Order Sistemi
- **3 çalıştırma modu:** Sıralı (Sequential) · Paralel · Karışık (Mixed)
- 3 adımlı wizard arayüzü ile görev oluşturma
- Görev ilerlemesini gerçek zamanlı takip etme

### 🗺️ İnteraktif Harita Editörü
- Leaflet tabanlı harita görünümü
- Waypoint ve zone oluşturma/düzenleme
- Kısıtlı bölge ve hız limiti yönetimi
- Canlı robot konumları

### 🧠 Akıllı Navigasyon
- **A\* algoritması** ile optimal rota hesaplama
- Kısıtlı bölgelerden kaçınma
- Önceden tanımlı navigasyon rotaları

### 🤖 Robot Simülatörü
- Fiziksel donanım olmadan tam sistem testi
- Gerçekçi batarya tüketimi ve şarj döngüleri
- 3 saniyede bir otomatik telemetri üretimi

### 📊 Dashboard & Analitik
- KPI kartları: Sistem sağlığı · Aktif görevler · Filo verimliliği
- Görev aktivite trendi, filo durum dağılımı, saatlik verim
- Karanlık tema (neon yeşil/cyan aksanlar)

### 🔐 Kullanıcı & Yetki Yönetimi
- JWT tabanlı kimlik doğrulama
- Rol bazlı erişim: Admin · Operator · Viewer
- Granüler izin sistemi

### 🔔 Alarm & Bakım
- Kritik/Uyarı/Bilgi seviyeli alarmlar
- Bakım modu ve geçmişi
- Şarj istasyonu yönetimi

---

## 📸 Ekran Görüntüleri

> Uygulama açık durumdayken `screenshots/` klasörüne eklenecek.

| Dashboard | Robot Listesi |
|-----------|---------------|
| ![Dashboard](docs/screenshots/dashboard.png) | ![Robots](docs/screenshots/robots.png) |

| Harita Görünümü | Mission Order Wizard |
|-----------------|----------------------|
| ![Map](docs/screenshots/map.png) | ![Orders](docs/screenshots/orders.png) |

---

## 🚀 Kurulum

### Gereksinimler

- **Python** 3.10+
- **Node.js** 18+
- **npm** 9+

### 1. Repoyu Klonla

```bash
git clone https://github.com/ks123098/rms.git
cd rms
```

### 2. Backend Kurulumu

```bash
cd backend

# Sanal ortam oluştur
python -m venv venv

# Aktif et
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

# Bağımlılıkları yükle
pip install -r requirements.txt

# Ortam değişkenlerini ayarla
cp .env.example .env
# .env dosyasını düzenle (SECRET_KEY değiştir)

# Veritabanını başlat
python setup_db.py

# Sunucuyu başlat
uvicorn app.main:app --reload
```

Backend `http://localhost:8000` adresinde çalışır.

### 3. Frontend Kurulumu

```bash
cd frontend

# Bağımlılıkları yükle
npm install --legacy-peer-deps

# Ortam değişkenlerini ayarla
cp .env.example .env

# Geliştirme sunucusunu başlat
npm start
```

Frontend `http://localhost:3000` adresinde açılır.

### 4. Varsayılan Giriş

| Kullanıcı | Şifre | Rol |
|-----------|-------|-----|
| `admin` | `admin123` | Admin |
| `operator` | `op123` | Operator |

---

## 📁 Proje Yapısı

```
rms/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   └── routes/          # FastAPI router'ları
│   │   │       ├── robots.py
│   │   │       ├── missions.py
│   │   │       ├── mission_orders.py
│   │   │       ├── navigation.py
│   │   │       ├── maps.py
│   │   │       ├── alarms.py
│   │   │       ├── auth.py
│   │   │       └── ...
│   │   ├── models/              # SQLAlchemy ORM modelleri
│   │   ├── schemas/             # Pydantic şemaları
│   │   ├── services/            # İş mantığı servisleri
│   │   │   ├── simulator.py     # Robot simülatörü
│   │   │   ├── navigation_service.py  # A* navigasyon
│   │   │   └── planner_service.py     # Görev planlayıcı
│   │   ├── config.py
│   │   ├── database.py
│   │   └── main.py
│   ├── maps/                    # YAML harita dosyaları
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── api/                 # Axios API istemcileri
│   │   ├── components/          # Yeniden kullanılabilir bileşenler
│   │   ├── hooks/               # Custom React hook'ları
│   │   ├── pages/               # Sayfa bileşenleri
│   │   ├── types/               # TypeScript tip tanımları
│   │   └── theme.ts             # MUI dark tema
│   └── package.json
│
├── .github/
│   └── workflows/               # CI/CD pipeline'ları
├── OOP_Diagrams.md              # UML & OOP diyagramları
└── README.md
```

---

## 📡 API Dokümantasyonu

Uygulama çalışırken aşağıdaki adreslerden interaktif API dokümantasyonuna erişebilirsiniz:

| Arayüz | URL |
|--------|-----|
| **Swagger UI** | `http://localhost:8000/docs` |
| **ReDoc** | `http://localhost:8000/redoc` |

### Temel Endpoint'ler

```
GET    /api/v1/robots                     → Tüm robotları listele
GET    /api/v1/robots/{id}/telemetry      → Robot telemetrisi
POST   /api/v1/missions                   → Görev oluştur
POST   /api/v1/missions/assign-best       → En uygun robota ata
GET    /api/v1/mission-orders             → Görev emirlerini listele
POST   /api/v1/mission-orders             → Görev emri oluştur
POST   /api/v1/mission-orders/{id}/execute→ Görev emrini çalıştır
GET    /api/v1/maps                       → Harita verisi
GET    /api/v1/alarms                     → Alarmları listele
POST   /api/v1/auth/login                 → Giriş yap (JWT)
```

---

## 📐 OOP & Mimari Diyagramları

Projenin tüm UML sınıf diyagramları, ER diyagramları, durum makineleri ve mimari diyagramları için:

👉 **[OOP_Diagrams.md](OOP_Diagrams.md)**

Diyagramlar şunları içerir:
- Tam Sınıf Diyagramı (18 sınıf)
- Katman bazlı sınıf diyagramları (Auth, Robot, Mission, Navigasyon, Servis)
- Entity-Relationship Diyagramı
- Robot & Görev Durum Makineleri
- Mission Order Sequence Diyagramı
- Simülatör Akış Diyagramı
- Katmanlı Mimari Diyagramı

---

## 🛠️ Teknoloji Yığını

### Backend
| Teknoloji | Sürüm | Amaç |
|-----------|-------|------|
| FastAPI | 0.109 | REST API framework |
| SQLAlchemy | 2.0 | ORM |
| Alembic | 1.13 | Veritabanı migrasyonları |
| Pydantic | 2.5 | Veri doğrulama |
| python-jose | 3.3 | JWT token'ları |
| passlib | 1.7 | Şifre hash'leme |
| Uvicorn | 0.27 | ASGI sunucu |

### Frontend
| Teknoloji | Sürüm | Amaç |
|-----------|-------|------|
| React | 19 | UI framework |
| TypeScript | 5 | Tip güvenliği |
| Material-UI | 7 | Bileşen kütüphanesi |
| TanStack Query | 5 | Server state yönetimi |
| React Router | 7 | Routing |
| Recharts | 3 | Grafik & Veri görselleştirme |
| Leaflet | 1.9 | İnteraktif harita |
| Axios | 1.13 | HTTP istemci |

---

## 🤝 Katkı

1. Fork'la
2. Feature branch oluştur: `git checkout -b feature/yeni-ozellik`
3. Değişikliklerini commit'le: `git commit -m 'feat: yeni özellik eklendi'`
4. Branch'ini push'la: `git push origin feature/yeni-ozellik`
5. Pull Request aç

---

## 📄 Lisans

Bu proje [MIT Lisansı](LICENSE) altında dağıtılmaktadır.

---

<div align="center">

**[ks123098](https://github.com/ks123098)** tarafından geliştirildi

⭐ Beğendiysen yıldız atmayı unutma!

</div>
