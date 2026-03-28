# RMS – OOP & UML Diyagramları

Bu dosya, Robot Management System (RMS) projesinin tüm OOP yapısını Mermaid diyagramları olarak içerir.
GitHub üzerinde doğrudan render edilir.

---

## İçindekiler

1. [Tam Sınıf Diyagramı (Tüm Sistem)](#1-tam-sınıf-diyagramı)
2. [Kimlik Doğrulama Katmanı](#2-kimlik-doğrulama-katmanı)
3. [Robot & Telemetri Katmanı](#3-robot--telemetri-katmanı)
4. [Görev (Mission) Katmanı](#4-görev-mission-katmanı)
5. [Harita & Navigasyon Katmanı](#5-harita--navigasyon-katmanı)
6. [Servis Katmanı](#6-servis-katmanı)
7. [Pydantic Şema Hiyerarşisi](#7-pydantic-şema-hiyerarşisi)
8. [Sistem Genelinde İlişki Diyagramı (ERD)](#8-entity-relationship-diyagramı)
9. [Görev Durumu Durum Makinesi](#9-görev-durumu-durum-makinesi)
10. [Robot Durumu Durum Makinesi](#10-robot-durumu-durum-makinesi)
11. [Mission Order Çalıştırma Akışı](#11-mission-order-çalıştırma-akışı)
12. [Simülatör Döngüsü](#12-simülatör-döngüsü)
13. [Katmanlı Mimari (Paket Diyagramı)](#13-katmanlı-mimari-paket-diyagramı)

---

## 1. Tam Sınıf Diyagramı

```mermaid
classDiagram
    %% ─── BASE ───────────────────────────────────────────
    class Base {
        <<SQLAlchemy DeclarativeBase>>
    }

    %% ─── AUTH ────────────────────────────────────────────
    class Role {
        +String id PK
        +String name
        +String description
        +JSON permissions
        +add_permission(permission: str) None
        +remove_permission(permission: str) None
        +has_permission(permission: str) bool
    }

    class User {
        +String id PK
        +String username
        +String password_hash
        +String full_name
        +String role_id FK
        +hash_password(password: str)$ str
        +verify_password(password: str) bool
        +has_permission(permission: str) bool
    }

    %% ─── ROBOT ───────────────────────────────────────────
    class AmrRobot {
        +String id PK
        +String name
        +String current_status
        +Float battery_level
        +String current_position_id FK
        +String current_mission_id FK
        +assign_mission(mission) bool
        +update_telemetry(telemetry) None
        +change_status(status: str) None
        +validate_mission(mission) bool
    }

    class TelemetryRecord {
        +String id PK
        +DateTime timestamp
        +String position_id FK
        +Float velocity
        +Float acceleration
        +Float battery_level
        +String error_code
        +String robot_id FK
        +is_battery_critical(threshold: float) bool
        +has_error() bool
    }

    class Alarm {
        +String id PK
        +DateTime timestamp
        +String severity
        +String message
        +Boolean is_active
        +String robot_id FK
        +acknowledge() None
        +close() None
        +is_critical() bool
    }

    %% ─── MISSION ─────────────────────────────────────────
    class MissionOrder {
        +String id PK
        +String name
        +String description
        +String status
        +Integer priority
        +DateTime created_at
        +DateTime started_at
        +DateTime completed_at
        +String created_by
        +String execution_mode
        +JSON tasks
        +to_dict() Dict
    }

    class Mission {
        +String id PK
        +DateTime created_at
        +String status
        +Integer priority
        +Float max_speed
        +Float estimated_duration_minutes
        +String route_id FK
        +String robot_id FK
        +String mission_order_id FK
        +start() None
        +cancel() None
        +complete() None
        +recalculate_eta() float
    }

    class MissionStep {
        +String id PK
        +Integer sequence_no
        +String target_waypoint_id FK
        +String action_type
        +Boolean completed
        +String mission_id FK
        +is_completed() bool
        +mark_completed() None
    }

    class TaskTemplate {
        +String id PK
        +String name
        +String description
        +String mission_type
        +Integer priority
        +Float max_speed
        +Float estimated_duration_minutes
        +String route_id FK
        +Boolean is_active
    }

    class TaskTemplateStep {
        +String id PK
        +Integer sequence_no
        +String target_waypoint_id FK
        +String action_type
        +String template_id FK
    }

    %% ─── NAV & MAP ───────────────────────────────────────
    class MapLayout {
        +String id PK
        +String name
        +DateTime created_at
        +find_waypoint_by_id(waypoint_id: str) Waypoint
        +find_zone_by_position(x: float, y: float) Zone
    }

    class Zone {
        +String id PK
        +String name
        +String type
        +Float max_allowed_speed
        +Boolean restricted
        +String map_layout_id FK
        +Float x
        +Float y
        +Float width
        +Float height
    }

    class Waypoint {
        +String id PK
        +Float x
        +Float y
        +Float orientation_deg
        +String zone_id FK
        +String map_layout_id FK
        +distance_to(other: Waypoint) float
        +belongs_to_zone(zone: Zone) bool
    }

    class NavigationRoute {
        +String id PK
        +String name
        +String description
        +Boolean is_active
        +DateTime created_at
        +length_meters() float
    }

    class RouteWaypoint {
        +String route_id FK
        +String waypoint_id FK
        +Integer sequence
    }

    %% ─── SYSTEM ──────────────────────────────────────────
    class ChargingStation {
        +String id PK
        +String location_id FK
        +Integer capacity
        +JSON current_robots
        +can_accept(robot) bool
        +reserve_slot(robot) bool
        +release_slot(robot) None
    }

    class SystemConfig {
        +String id PK
        +Float max_global_speed
        +Float min_battery_level_for_mission
        +Integer telemetry_interval_seconds
        +is_speed_allowed(speed: float, zone) bool
        +is_battery_sufficient(level: float) bool
    }

    class Report {
        +String id PK
        +String type
        +DateTime period_start
        +DateTime period_end
        +DateTime generated_at
        +JSON data
        +generate() None
        +export_to_pdf() None
        +export_to_excel() None
    }

    %% ─── INHERITANCE ─────────────────────────────────────
    Base <|-- Role
    Base <|-- User
    Base <|-- AmrRobot
    Base <|-- TelemetryRecord
    Base <|-- Alarm
    Base <|-- MissionOrder
    Base <|-- Mission
    Base <|-- MissionStep
    Base <|-- TaskTemplate
    Base <|-- TaskTemplateStep
    Base <|-- MapLayout
    Base <|-- Zone
    Base <|-- Waypoint
    Base <|-- NavigationRoute
    Base <|-- RouteWaypoint
    Base <|-- ChargingStation
    Base <|-- SystemConfig
    Base <|-- Report

    %% ─── RELATIONSHIPS ───────────────────────────────────
    Role "1" --> "0..*" User : has
    User "*" --> "1" Role : belongs to

    AmrRobot "1" --> "0..*" Mission : assigned
    AmrRobot "1" --> "0..*" TelemetryRecord : generates
    AmrRobot "1" --> "0..*" Alarm : triggers
    AmrRobot "0..1" --> "0..1" Waypoint : current position
    AmrRobot "0..1" --> "0..1" Mission : active mission

    MissionOrder "1" --> "0..*" Mission : contains
    Mission "1" --> "0..*" MissionStep : has steps
    Mission "*" --> "0..1" AmrRobot : assigned to
    Mission "*" --> "0..1" NavigationRoute : follows
    Mission "*" --> "0..1" MissionOrder : part of

    MissionStep "*" --> "1" Waypoint : targets

    TaskTemplate "1" --> "0..*" TaskTemplateStep : defines
    TaskTemplateStep "*" --> "1" Waypoint : targets
    TaskTemplate "*" --> "0..1" NavigationRoute : uses

    NavigationRoute "1" --> "0..*" RouteWaypoint : composed of
    RouteWaypoint "*" --> "1" Waypoint : references

    MapLayout "1" --> "0..*" Waypoint : contains
    MapLayout "1" --> "0..*" Zone : contains
    Zone "1" --> "0..*" Waypoint : includes

    TelemetryRecord "*" --> "0..1" Waypoint : position
    ChargingStation "*" --> "1" Waypoint : located at
```

---

## 2. Kimlik Doğrulama Katmanı

```mermaid
classDiagram
    class Base {
        <<SQLAlchemy DeclarativeBase>>
    }

    class Role {
        +String id PK
        +String name
        +String description
        +JSON permissions
        +add_permission(permission: str) None
        +remove_permission(permission: str) None
        +has_permission(permission: str) bool
    }

    class User {
        +String id PK
        +String username
        +String password_hash
        +String full_name
        +String role_id FK
        +hash_password(password: str)$ str
        +verify_password(password: str) bool
        +has_permission(permission: str) bool
    }

    class Token {
        <<Pydantic Schema>>
        +String access_token
        +String token_type
        +UserResponse user
        +RoleResponse role
    }

    class UserLogin {
        <<Pydantic Schema>>
        +String username
        +String password
    }

    class UserCreate {
        <<Pydantic Schema>>
        +String username
        +String full_name
        +String password
        +String role_id
    }

    Base <|-- Role
    Base <|-- User
    Role "1" --> "0..*" User : has many
    User "*" --> "1" Role : belongs to
    UserLogin ..> Token : produces
    UserCreate ..> User : creates
```

---

## 3. Robot & Telemetri Katmanı

```mermaid
classDiagram
    class AmrRobot {
        +String id PK
        +String name
        +String current_status
        +Float battery_level
        +String current_position_id FK
        +String current_mission_id FK
        +assign_mission(mission) bool
        +update_telemetry(telemetry) None
        +change_status(status: str) None
        +validate_mission(mission) bool
    }

    class TelemetryRecord {
        +String id PK
        +DateTime timestamp
        +String position_id FK
        +Float velocity
        +Float acceleration
        +Float battery_level
        +String error_code
        +String robot_id FK
        +is_battery_critical(threshold: float) bool
        +has_error() bool
    }

    class Alarm {
        +String id PK
        +DateTime timestamp
        +String severity
        +String message
        +Boolean is_active
        +String robot_id FK
        +acknowledge() None
        +close() None
        +is_critical() bool
    }

    class ChargingStation {
        +String id PK
        +String location_id FK
        +Integer capacity
        +JSON current_robots
        +can_accept(robot) bool
        +reserve_slot(robot) bool
        +release_slot(robot) None
    }

    class Waypoint {
        +String id PK
        +Float x
        +Float y
        +Float orientation_deg
        +distance_to(other: Waypoint) float
    }

    class RobotSimulator {
        <<Service>>
        +bool running
        +Dict robot_states
        +start() None
        +stop() None
        +simulation_tick() None
        +update_robot(db, robot) None
        +handle_charging(db, robot) None
        +handle_idle(db, robot) None
        +handle_active_mission(db, robot) None
        +generate_telemetry(db, robot) None
    }

    AmrRobot "1" --> "0..*" TelemetryRecord : generates
    AmrRobot "1" --> "0..*" Alarm : triggers
    AmrRobot "*" --> "0..1" Waypoint : current position
    ChargingStation "*" --> "1" Waypoint : located at
    TelemetryRecord "*" --> "0..1" Waypoint : position at
    RobotSimulator ..> AmrRobot : simulates
    RobotSimulator ..> TelemetryRecord : creates
```

---

## 4. Görev (Mission) Katmanı

```mermaid
classDiagram
    class MissionOrder {
        +String id PK
        +String name
        +String description
        +String status
        +Integer priority
        +DateTime created_at
        +DateTime started_at
        +DateTime completed_at
        +String created_by
        +String execution_mode
        +JSON tasks
        +to_dict() Dict
    }

    class Mission {
        +String id PK
        +DateTime created_at
        +String status
        +Integer priority
        +Float max_speed
        +Float estimated_duration_minutes
        +String route_id FK
        +String robot_id FK
        +String mission_order_id FK
        +start() None
        +cancel() None
        +complete() None
        +recalculate_eta() float
    }

    class MissionStep {
        +String id PK
        +Integer sequence_no
        +String target_waypoint_id FK
        +String action_type
        +Boolean completed
        +String mission_id FK
        +is_completed() bool
        +mark_completed() None
    }

    class TaskTemplate {
        +String id PK
        +String name
        +String description
        +String mission_type
        +Integer priority
        +Float max_speed
        +Float estimated_duration_minutes
        +String route_id FK
        +Boolean is_active
    }

    class TaskTemplateStep {
        +String id PK
        +Integer sequence_no
        +String target_waypoint_id FK
        +String action_type
        +String template_id FK
    }

    class AmrRobot {
        +String id PK
        +String name
        +String current_status
        +Float battery_level
    }

    class NavigationRoute {
        +String id PK
        +String name
        +Boolean is_active
        +length_meters() float
    }

    class Waypoint {
        +String id PK
        +Float x
        +Float y
    }

    class PlannerService {
        <<Service>>
        +Session db
        +assign_mission_to_best_robot(mission) AmrRobot
    }

    MissionOrder "1" --> "0..*" Mission : contains
    Mission "*" --> "0..1" MissionOrder : part of
    Mission "1" --> "0..*" MissionStep : has
    Mission "*" --> "0..1" AmrRobot : assigned to
    Mission "*" --> "0..1" NavigationRoute : follows
    MissionStep "*" --> "1" Waypoint : targets

    TaskTemplate "1" --> "0..*" TaskTemplateStep : defines
    TaskTemplateStep "*" --> "1" Waypoint : targets
    TaskTemplate "*" --> "0..1" NavigationRoute : uses

    PlannerService ..> Mission : processes
    PlannerService ..> AmrRobot : selects
```

---

## 5. Harita & Navigasyon Katmanı

```mermaid
classDiagram
    class MapLayout {
        +String id PK
        +String name
        +DateTime created_at
        +find_waypoint_by_id(waypoint_id: str) Waypoint
        +find_zone_by_position(x: float, y: float) Zone
    }

    class Zone {
        +String id PK
        +String name
        +String type
        +Float max_allowed_speed
        +Boolean restricted
        +String map_layout_id FK
        +Float x
        +Float y
        +Float width
        +Float height
    }

    class Waypoint {
        +String id PK
        +Float x
        +Float y
        +Float orientation_deg
        +String zone_id FK
        +String map_layout_id FK
        +distance_to(other: Waypoint) float
        +belongs_to_zone(zone: Zone) bool
    }

    class NavigationRoute {
        +String id PK
        +String name
        +String description
        +Boolean is_active
        +DateTime created_at
        +length_meters() float
    }

    class RouteWaypoint {
        +String route_id FK
        +String waypoint_id FK
        +Integer sequence
    }

    class NavigationService {
        <<Service>>
        +Session db
        +calculate_route(start_id, end_id, avoid_restricted) NavigationRoute
        +_build_graph(waypoints, avoid_restricted) dict
        +_astar(start, end, graph) List~Waypoint~
        +_reconstruct_path(came_from, current_id, start_id) List~Waypoint~
        +optimize_route(route) NavigationRoute
        +check_route_validity(route) bool
    }

    class MapLoaderService {
        <<Service>>
        +Session db
        +load_from_yaml(yaml_path: str) MapLayout
        +get_map_metadata(yaml_path: str) Dict
    }

    MapLayout "1" --> "0..*" Waypoint : contains
    MapLayout "1" --> "0..*" Zone : contains
    Zone "1" --> "0..*" Waypoint : includes
    Waypoint "*" --> "0..1" Zone : inside
    Waypoint "*" --> "0..1" MapLayout : belongs to

    NavigationRoute "1" --> "0..*" RouteWaypoint : composed of
    RouteWaypoint "*" --> "1" Waypoint : references
    RouteWaypoint "*" --> "1" NavigationRoute : part of

    NavigationService ..> NavigationRoute : builds
    NavigationService ..> Waypoint : traverses
    MapLoaderService ..> MapLayout : creates
```

---

## 6. Servis Katmanı

```mermaid
classDiagram
    class NavigationService {
        <<Service>>
        +Session db
        +calculate_route(start_id, end_id, avoid_restricted) NavigationRoute
        +_build_graph(waypoints, avoid_restricted) dict
        +_astar(start, end, graph) List~Waypoint~
        +_reconstruct_path(came_from, current_id, start_id) List~Waypoint~
        +optimize_route(route) NavigationRoute
        +check_route_validity(route) bool
    }

    class PlannerService {
        <<Service>>
        +Session db
        +assign_mission_to_best_robot(mission) AmrRobot
    }

    class RobotSimulator {
        <<Service>>
        +bool running
        +Dict robot_states
        +start() None
        +stop() None
        +simulation_tick() None
        +update_robot(db, robot) None
        +handle_charging(db, robot) None
        +handle_idle(db, robot) None
        +handle_active_mission(db, robot) None
        +generate_telemetry(db, robot) None
    }

    class MapLoaderService {
        <<Service>>
        +Session db
        +load_from_yaml(yaml_path: str) MapLayout
        +get_map_metadata(yaml_path: str) Dict
    }

    class AmrRobot {
        +String id PK
        +String current_status
        +Float battery_level
    }

    class Mission {
        +String id PK
        +String status
    }

    class NavigationRoute {
        +String id PK
        +String name
    }

    class MapLayout {
        +String id PK
        +String name
    }

    PlannerService ..> AmrRobot : selects best
    PlannerService ..> Mission : assigns
    NavigationService ..> NavigationRoute : calculates
    RobotSimulator ..> AmrRobot : updates state
    RobotSimulator ..> Mission : progresses
    MapLoaderService ..> MapLayout : loads
```

---

## 7. Pydantic Şema Hiyerarşisi

```mermaid
classDiagram
    %% ─── USER SCHEMAS ────────────────────────────────────
    class RoleBase {
        <<Schema>>
        +String name
        +String description
        +List permissions
    }
    class RoleResponse {
        <<Schema>>
        +String id
    }
    class UserBase {
        <<Schema>>
        +String username
        +String full_name
    }
    class UserCreate {
        <<Schema>>
        +String password
        +String role_id
    }
    class UserUpdate {
        <<Schema>>
        +String username
        +String full_name
        +String role_id
        +String password
    }
    class UserResponse {
        <<Schema>>
        +String id
        +String role_id
    }
    class Token {
        <<Schema>>
        +String access_token
        +String token_type
        +UserResponse user
        +RoleResponse role
    }

    %% ─── ROBOT SCHEMAS ───────────────────────────────────
    class RobotBase {
        <<Schema>>
        +String name
        +String current_status
        +Float battery_level
    }
    class RobotCreate {
        <<Schema>>
        +String id
    }
    class RobotResponse {
        <<Schema>>
        +String id
        +String current_position_id
        +String current_mission_id
    }
    class RobotUpdate {
        <<Schema>>
        +String name
        +String current_status
        +Float battery_level
        +String current_position_id
    }

    %% ─── MISSION SCHEMAS ─────────────────────────────────
    class MissionBase {
        <<Schema>>
        +String status
        +Integer priority
        +Float max_speed
        +Float estimated_duration_minutes
    }
    class MissionCreate {
        <<Schema>>
        +String id
        +String robot_id
        +String route_id
        +List steps
    }
    class MissionResponse {
        <<Schema>>
        +String id
        +DateTime created_at
        +String robot_id
        +String route_id
        +List steps
    }

    %% ─── NAVIGATION SCHEMAS ──────────────────────────────
    class WaypointBase {
        <<Schema>>
        +Float x
        +Float y
        +Float orientation_deg
        +String zone_id
    }
    class WaypointResponse {
        <<Schema>>
        +String id
        +String map_layout_id
    }
    class NavigationRouteBase {
        <<Schema>>
        +String name
        +String description
        +Boolean is_active
    }
    class NavigationRouteResponse {
        <<Schema>>
        +String id
        +List waypoints
        +Float length_meters
    }

    %% ─── INHERITANCE ─────────────────────────────────────
    RoleBase <|-- RoleResponse
    UserBase <|-- UserCreate
    UserBase <|-- UserResponse
    RobotBase <|-- RobotCreate
    RobotBase <|-- RobotResponse
    MissionBase <|-- MissionCreate
    MissionBase <|-- MissionResponse
    WaypointBase <|-- WaypointResponse
    NavigationRouteBase <|-- NavigationRouteResponse
```

---

## 8. Entity-Relationship Diyagramı

```mermaid
erDiagram
    ROLE {
        string id PK
        string name
        string description
        json permissions
    }
    USER {
        string id PK
        string username
        string password_hash
        string full_name
        string role_id FK
    }
    AMR_ROBOT {
        string id PK
        string name
        string current_status
        float battery_level
        string current_position_id FK
        string current_mission_id FK
    }
    MISSION_ORDER {
        string id PK
        string name
        string description
        string status
        int priority
        string execution_mode
        json tasks
        datetime created_at
        string created_by
    }
    MISSION {
        string id PK
        string status
        int priority
        float max_speed
        float estimated_duration_minutes
        string robot_id FK
        string route_id FK
        string mission_order_id FK
        datetime created_at
    }
    MISSION_STEP {
        string id PK
        int sequence_no
        string action_type
        bool completed
        string mission_id FK
        string target_waypoint_id FK
    }
    TASK_TEMPLATE {
        string id PK
        string name
        string mission_type
        int priority
        float max_speed
        bool is_active
        string route_id FK
    }
    TASK_TEMPLATE_STEP {
        string id PK
        int sequence_no
        string action_type
        string template_id FK
        string target_waypoint_id FK
    }
    MAP_LAYOUT {
        string id PK
        string name
        datetime created_at
    }
    ZONE {
        string id PK
        string name
        string type
        float max_allowed_speed
        bool restricted
        float x
        float y
        float width
        float height
        string map_layout_id FK
    }
    WAYPOINT {
        string id PK
        float x
        float y
        float orientation_deg
        string zone_id FK
        string map_layout_id FK
    }
    NAVIGATION_ROUTE {
        string id PK
        string name
        bool is_active
        datetime created_at
    }
    ROUTE_WAYPOINT {
        string route_id FK
        string waypoint_id FK
        int sequence
    }
    TELEMETRY_RECORD {
        string id PK
        datetime timestamp
        float velocity
        float acceleration
        float battery_level
        string error_code
        string robot_id FK
        string position_id FK
    }
    ALARM {
        string id PK
        datetime timestamp
        string severity
        string message
        bool is_active
        string robot_id FK
    }
    CHARGING_STATION {
        string id PK
        int capacity
        json current_robots
        string location_id FK
    }
    SYSTEM_CONFIG {
        string id PK
        float max_global_speed
        float min_battery_level_for_mission
        int telemetry_interval_seconds
    }
    REPORT {
        string id PK
        string type
        datetime period_start
        datetime period_end
        datetime generated_at
        json data
    }

    ROLE ||--o{ USER : "has"
    AMR_ROBOT }o--|| WAYPOINT : "current position"
    AMR_ROBOT ||--o{ TELEMETRY_RECORD : "generates"
    AMR_ROBOT ||--o{ ALARM : "triggers"
    AMR_ROBOT ||--o{ MISSION : "assigned"
    MISSION_ORDER ||--o{ MISSION : "contains"
    MISSION }o--|| NAVIGATION_ROUTE : "follows"
    MISSION ||--o{ MISSION_STEP : "has"
    MISSION_STEP }o--|| WAYPOINT : "targets"
    TASK_TEMPLATE ||--o{ TASK_TEMPLATE_STEP : "defines"
    TASK_TEMPLATE_STEP }o--|| WAYPOINT : "targets"
    TASK_TEMPLATE }o--o| NAVIGATION_ROUTE : "uses"
    NAVIGATION_ROUTE ||--o{ ROUTE_WAYPOINT : "composed of"
    ROUTE_WAYPOINT }o--|| WAYPOINT : "references"
    MAP_LAYOUT ||--o{ WAYPOINT : "contains"
    MAP_LAYOUT ||--o{ ZONE : "contains"
    ZONE ||--o{ WAYPOINT : "includes"
    TELEMETRY_RECORD }o--o| WAYPOINT : "position"
    CHARGING_STATION }o--|| WAYPOINT : "located at"
```

---

## 9. Görev Durumu Durum Makinesi

```mermaid
stateDiagram-v2
    [*] --> Planned : Mission oluşturuldu

    Planned --> Assigned : Robot atandı
    Planned --> Cancelled : İptal edildi

    Assigned --> InProgress : start() çağrıldı
    Assigned --> Cancelled : İptal edildi

    InProgress --> Completed : Tüm adımlar tamamlandı
    InProgress --> Cancelled : cancel() çağrıldı

    Completed --> [*]
    Cancelled --> [*]

    note right of Planned
        priority, max_speed,
        estimated_duration_minutes
        ayarlanır
    end note

    note right of InProgress
        MissionStep'ler sırayla
        tamamlanır
        recalculate_eta() çalışır
    end note
```

---

## 10. Robot Durumu Durum Makinesi

```mermaid
stateDiagram-v2
    [*] --> Idle : Robot sisteme eklendi

    Idle --> Active : Görev atandı
    Idle --> Charging : Batarya düşük / istasyon müsait
    Idle --> Maintenance : Bakım modu aktif

    Active --> Idle : Görev tamamlandı
    Active --> Charging : Görev bitti + batarya düşük
    Active --> Error : Hata oluştu

    Charging --> Idle : Şarj tamamlandı (≥95%)

    Maintenance --> Idle : Bakım tamamlandı

    Error --> Idle : Hata çözüldü
    Error --> Maintenance : Fiziksel müdahale gerekli

    note right of Active
        Simülatör 3 saniyede bir
        telemetri üretir
        Batarya 0.1%/dk azalır
    end note

    note right of Charging
        ChargingStation.reserve_slot()
        çağrılır
    end note
```

---

## 11. Mission Order Çalıştırma Akışı

```mermaid
sequenceDiagram
    participant Client as Kullanıcı / API
    participant Router as MissionOrders Router
    participant DB as Veritabanı
    participant Planner as PlannerService
    participant Sim as RobotSimulator

    Client->>Router: POST /mission-orders/{id}/execute
    Router->>DB: MissionOrder'ı getir
    DB-->>Router: MissionOrder (status=Pending)

    Router->>Router: execution_mode kontrol et

    alt Sequential (Sıralı)
        loop Her görev için
            Router->>DB: Mission oluştur
            Router->>Planner: assign_mission_to_best_robot()
            Planner->>DB: Uygun robot sorgula
            DB-->>Planner: Idle + yeterli batarya
            Planner-->>Router: AmrRobot
            Router->>DB: Mission.robot_id güncelle
        end
    else Parallel (Paralel)
        Router->>DB: Tüm Mission'ları aynı anda oluştur
        loop Her görev için eş zamanlı
            Router->>Planner: assign_mission_to_best_robot()
            Planner-->>Router: AmrRobot
        end
    else Mixed (Karışık)
        loop Her grup için sırayla
            Router->>DB: Gruptaki Mission'ları oluştur
            note over Router: Grup içi paralel çalışır
        end
    end

    Router->>DB: MissionOrder.status = InProgress
    Router->>DB: MissionOrder.started_at = now()
    Router-->>Client: {message, order_id}

    loop Aktif görev boyunca
        Sim->>DB: AmrRobot telemetri güncelle
        Sim->>DB: MissionStep.completed = True
        Sim->>DB: Mission.status = Completed
    end

    Router->>DB: MissionOrder.status = Completed
```

---

## 12. Simülatör Döngüsü

```mermaid
flowchart TD
    A([Uygulama başlatıldı]) --> B[start_simulator çağrıldı]
    B --> C{running == True?}
    C -- Evet --> D[simulation_tick]
    C -- Hayır --> Z([Simülatör durdu])

    D --> E[DB oturumu aç]
    E --> F[Tüm robotları getir]
    F --> G{Her robot için}

    G --> H{current_status?}

    H -- Idle --> I[handle_idle]
    H -- Active --> J[handle_active_mission]
    H -- Charging --> K[handle_charging]

    I --> L{Atanmış mission var mı?}
    L -- Evet --> M[status = Active]
    L -- Hayır --> N[Bekle]

    J --> O[Mevcut adımı ilerlet]
    O --> P{Tüm adımlar bitti mi?}
    P -- Evet --> Q[Mission.complete\nstatus = Idle]
    P -- Hayır --> R[generate_telemetry]

    K --> S{battery >= 95%?}
    S -- Evet --> T[status = Idle\nChargingStation.release_slot]
    S -- Hayır --> U[Batarya dolduruluyor]

    R --> V[TelemetryRecord kaydet\nbattery -= 0.1%]
    V --> W[Alarm kontrolü\nbattery < eşik?]
    W -- Evet --> X[Alarm oluştur]
    W -- Hayır --> G

    M --> G
    N --> G
    Q --> G
    T --> G
    U --> G
    X --> G

    G --> Y[3 saniye bekle]
    Y --> C
```

---

## 13. Katmanlı Mimari (Paket Diyagramı)

```mermaid
graph TB
    subgraph Frontend["🖥️ Frontend — React / TypeScript"]
        direction TB
        UI["UI Components\nDashboard · RobotList · MapView\nMissionOrderCreator · Statistics"]
        Hooks["Custom Hooks\nuseRobots · useMissions\nuseOrders · useTelemetry"]
        Store["State\nTanStack Query\n(server state cache)"]
        UI --> Hooks --> Store
    end

    subgraph API["🔌 API Katmanı — FastAPI"]
        direction TB
        Auth["Auth Router\n/auth/login"]
        Robots["Robots Router\n/api/v1/robots"]
        Missions["Missions Router\n/api/v1/missions"]
        Orders["Orders Router\n/api/v1/mission-orders"]
        Nav["Navigation Router\n/api/v1/navigation"]
        Map["Map Router\n/api/v1/maps"]
        Alarms["Alarms Router\n/api/v1/alarms"]
        Config["Config Router\n/api/v1/system-config"]
    end

    subgraph Services["⚙️ Servis Katmanı"]
        direction TB
        NavSvc["NavigationService\nA* rota hesaplama"]
        PlanSvc["PlannerService\nEn uygun robot seçimi"]
        SimSvc["RobotSimulator\nGerçek zamanlı simülasyon"]
        MapSvc["MapLoaderService\nYAML harita yükleyici"]
    end

    subgraph Models["🗃️ Model Katmanı — SQLAlchemy ORM"]
        direction LR
        RobotM["AmrRobot\nTelemetryRecord\nAlarm\nChargingStation"]
        MissionM["Mission\nMissionOrder\nMissionStep\nTaskTemplate"]
        NavM["Waypoint\nZone\nNavigationRoute\nMapLayout"]
        SysM["User\nRole\nSystemConfig\nReport"]
    end

    subgraph DB["💾 Veritabanı — SQLite"]
        Tables["15+ Tablo\nrms.db"]
    end

    Frontend -- "HTTP/JSON\nAxios" --> API
    API --> Services
    API --> Models
    Services --> Models
    Models --> DB
```

---

> **Not:** Tüm diyagramlar [Mermaid](https://mermaid.js.org/) formatındadır ve GitHub Markdown'da doğrudan render edilir.
