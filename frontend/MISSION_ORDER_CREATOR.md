# Mission Order Creator - Frontend Component

## ✅ Tamamlanan Özellikler

### 🎨 UI Components
- ✅ **3-Step Wizard** - Order Details → Add Tasks → Review
- ✅ **Task Builder** - Robot, Action, Waypoint seçimi
- ✅ **Task List** - Eklenen görevleri görüntüle
- ✅ **Drag to Reorder** - Görevleri sırala (up/down arrows)
- ✅ **Visual Timeline** - Görev sırasını görsel olarak gör
- ✅ **Execution Modes** - Sequential, Parallel, Mixed
- ✅ **Parallel Groups** - Mixed mode için grup desteği
- ✅ **Save & Execute** - Kaydet veya direkt çalıştır

### 🎯 Özellikler

#### Step 1: Order Details
- Order name
- Description
- Priority (1-10)
- Execution mode seçimi
- Mode açıklamaları

#### Step 2: Add Tasks
- **Robot seçimi** - Dropdown ile robot seç
- **Action seçimi** - navigate, pick, drop, charge, patrol
- **Waypoint seçimi** - Hedef waypoint
- **Parallel group** - Mixed mode için
- **Description** - Opsiyonel açıklama
- **Add Task** butonu
- **Task List** - Eklenen görevler
  - Sequence number
  - Robot, Action, Waypoint chips
  - Move up/down arrows
  - Delete button

#### Step 3: Review & Execute
- Order summary
- Visual timeline
- Color-coded tasks
- Save or Save & Execute

### 🎨 Tasarım
- **Dark theme** - Web uygulamasıyla uyumlu
- **Color-coded actions:**
  - Navigate: Blue (#3b82f6)
  - Pick: Green (#10b981)
  - Drop: Amber (#f59e0b)
  - Charge: Purple (#8b5cf6)
  - Patrol: Cyan (#06b6d4)

### 📦 Kullanım

```typescript
import { MissionOrderCreator } from '../components/MissionOrderCreator';

// TaskDefinition.tsx içinde
<MissionOrderCreator />
```

### 🚀 Nasıl Çalışır

1. **"Create Mission Order"** butonuna tıkla
2. **Step 1:** Order detaylarını gir
3. **Step 2:** Görevleri ekle
   - Robot seç
   - Action seç
   - Waypoint seç
   - (Opsiyonel) Parallel group belirt
   - "Add Task" tıkla
   - Görevleri sırala (up/down)
4. **Step 3:** Review yap
   - Timeline'ı gör
   - "Save" veya "Save & Execute" tıkla

### 💡 Örnek Kullanım

**Senaryo 1: Paralel Devriye**
```
Execution Mode: Parallel
Tasks:
  - AMR-001 → Patrol → wp-001
  - AMR-002 → Patrol → wp-007
  - AMR-003 → Patrol → wp-010
```

**Senaryo 2: Sıralı Görevler**
```
Execution Mode: Sequential
Tasks:
  1. AMR-001 → Navigate → wp-001
  2. AMR-002 → Navigate → wp-007
  3. AMR-003 → Charge → wp-010
```

**Senaryo 3: Karma Mod**
```
Execution Mode: Mixed
Tasks:
  Group 1 (Paralel):
    - AMR-001 → Navigate → wp-001
    - AMR-002 → Navigate → wp-007
  Group 2 (Paralel):
    - AMR-003 → Charge → wp-010
```

### 🔗 API Integration

Component otomatik olarak:
- `POST /api/v1/mission-orders/` - Order oluşturur
- `POST /api/v1/mission-orders/{id}/execute` - Execute eder
- Query invalidation ile listeyi günceller

### 📝 TODO (Gelecek İyileştirmeler)

- [ ] Drag & Drop ile task sıralama (react-beautiful-dnd)
- [ ] Task templates (sık kullanılan görev şablonları)
- [ ] Map üzerinde waypoint seçimi
- [ ] Real-time execution preview
- [ ] Task validation (robot availability check)
- [ ] Estimated completion time
- [ ] Clone existing order

---

**Durum**: ✅ Tamamlandı ve kullanıma hazır!
