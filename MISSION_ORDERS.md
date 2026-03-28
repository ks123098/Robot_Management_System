# Görev Emri Yönetimi (Mission Order Management)

## 🎯 Özellikler

### Backend (✅ Tamamlandı)
- ✅ **MissionOrder Model** - Çoklu robot görev yönetimi
- ✅ **API Endpoints** - CRUD + Execute + Cancel
- ✅ **Paralel Görevler** - Aynı anda birden fazla robot
- ✅ **Sıralı Görevler** - Görevler sırayla çalışır
- ✅ **Karma Mod** - Paralel gruplar + sıralı execution

### API Endpoints

#### 1. Görev Emri Oluştur
```http
POST /api/v1/mission-orders/
```

**Request Body:**
```json
{
  "name": "Warehouse Operations - Morning Shift",
  "description": "Multiple robot coordination task",
  "priority": 8,
  "execution_mode": "mixed",  // sequential, parallel, mixed
  "tasks": [
    {
      "robot_id": "AMR-001",
      "action": "navigate",
      "waypoint_id": "wp-001",
      "sequence_number": 1,
      "parallel_group": 1,
      "description": "Go to storage A"
    },
    {
      "robot_id": "AMR-002",
      "action": "patrol",
      "waypoint_id": "wp-007",
      "sequence_number": 1,
      "parallel_group": 1,
      "description": "Patrol loading dock"
    },
    {
      "robot_id": "AMR-003",
      "action": "charge",
      "waypoint_id": "wp-010",
      "sequence_number": 2,
      "parallel_group": null,
      "description": "Charge at station 1"
    }
  ]
}
```

#### 2. Görev Emrini Çalıştır
```http
POST /api/v1/mission-orders/{order_id}/execute
```

#### 3. Görev Emrini İptal Et
```http
PATCH /api/v1/mission-orders/{order_id}/cancel
```

#### 4. Tüm Görev Emirlerini Listele
```http
GET /api/v1/mission-orders/
```

#### 5. Görev Emrini Sil
```http
DELETE /api/v1/mission-orders/{order_id}
```

## 📊 Execution Modes

### 1. Sequential (Sıralı)
```
Task 1 (Robot A) → Task 2 (Robot B) → Task 3 (Robot C)
```
- Görevler sırayla çalışır
- Bir görev bitmeden diğeri başlamaz

### 2. Parallel (Paralel)
```
Task 1 (Robot A) ┐
Task 2 (Robot B) ├─→ Hepsi aynı anda
Task 3 (Robot C) ┘
```
- Tüm görevler aynı anda başlar
- Robotlar bağımsız çalışır

### 3. Mixed (Karma)
```
Group 1: Task 1 (Robot A) + Task 2 (Robot B)  ─→  Paralel
         ↓
Group 2: Task 3 (Robot C)  ─→  Sıralı
```
- `parallel_group` alanı ile gruplandırma
- Aynı gruptaki görevler paralel çalışır
- Farklı gruplar sırayla çalışır

## 🎨 Frontend (Geliştirilecek)

### MissionOrderForm Component

```typescript
interface Task {
  robot_id: string;
  action: 'navigate' | 'pick' | 'drop' | 'charge' | 'patrol';
  waypoint_id: string;
  sequence_number: number;
  parallel_group?: number;
  description?: string;
}

interface MissionOrder {
  name: string;
  description?: string;
  priority: number;
  execution_mode: 'sequential' | 'parallel' | 'mixed';
  tasks: Task[];
}
```

### UI Özellikleri (Planlandı)
- ✅ Robot seçimi (dropdown)
- ✅ Aksiyon seçimi (navigate, pick, drop, charge, patrol)
- ✅ Waypoint seçimi (haritadan veya listeden)
- ✅ Sıra numarası
- ✅ Paralel grup (opsiyonel)
- ✅ Görev ekleme/silme
- ✅ Drag & drop ile sıralama
- ✅ Görsel timeline preview
- ✅ Kaydet ve çalıştır

## 💡 Kullanım Örnekleri

### Örnek 1: Basit Sıralı Görev
```python
# Robot 1 → Depo A'ya git
# Robot 2 → Yükleme noktasına git
# Robot 3 → Şarj ol

order = {
    "name": "Sequential Warehouse Tour",
    "execution_mode": "sequential",
    "tasks": [
        {"robot_id": "AMR-001", "action": "navigate", "waypoint_id": "wp-001", "sequence_number": 1},
        {"robot_id": "AMR-002", "action": "navigate", "waypoint_id": "wp-007", "sequence_number": 2},
        {"robot_id": "AMR-003", "action": "charge", "waypoint_id": "wp-010", "sequence_number": 3}
    ]
}
```

### Örnek 2: Paralel Devriye
```python
# Tüm robotlar aynı anda farklı bölgelerde devriye

order = {
    "name": "Parallel Patrol",
    "execution_mode": "parallel",
    "tasks": [
        {"robot_id": "AMR-001", "action": "patrol", "waypoint_id": "wp-001", "sequence_number": 1},
        {"robot_id": "AMR-002", "action": "patrol", "waypoint_id": "wp-007", "sequence_number": 1},
        {"robot_id": "AMR-003", "action": "patrol", "waypoint_id": "wp-010", "sequence_number": 1}
    ]
}
```

### Örnek 3: Karma Mod (En Gelişmiş)
```python
# Grup 1: AMR-001 ve AMR-002 paralel çalışır
# Grup 2: AMR-003 tek başına çalışır (Grup 1 bittikten sonra)

order = {
    "name": "Mixed Mode Operations",
    "execution_mode": "mixed",
    "tasks": [
        {"robot_id": "AMR-001", "action": "navigate", "waypoint_id": "wp-001", 
         "sequence_number": 1, "parallel_group": 1},
        {"robot_id": "AMR-002", "action": "navigate", "waypoint_id": "wp-007", 
         "sequence_number": 1, "parallel_group": 1},
        {"robot_id": "AMR-003", "action": "charge", "waypoint_id": "wp-010", 
         "sequence_number": 2, "parallel_group": 2}
    ]
}
```

## 🚀 Sonraki Adımlar

1. **Frontend Component** - MissionOrderForm.tsx oluştur
2. **Visual Timeline** - Görev sırasını görsel olarak göster
3. **Drag & Drop** - Görevleri sürükleyerek sırala
4. **Real-time Status** - Görev durumunu canlı takip et
5. **Templates** - Sık kullanılan görev şablonları

## 📝 Notlar

- `parallel_group` null ise görev sırayla çalışır
- Aynı `parallel_group` değerine sahip görevler paralel çalışır
- `sequence_number` görevlerin genel sırasını belirler
- Execution mode "mixed" ise hem parallel_group hem sequence_number kullanılır

---

**Durum**: Backend ✅ Tamamlandı | Frontend 🚧 Geliştirilecek
