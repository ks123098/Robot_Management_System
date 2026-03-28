"""
Initialize database with warehouse map data from YAML
"""
import yaml
from pathlib import Path
from app.database import SessionLocal
from app.models import MapLayout, Zone, Waypoint

def load_warehouse_map():
    """Load warehouse map from YAML and populate database"""
    db = SessionLocal()
    
    try:
        # Check if map already exists
        existing_map = db.query(MapLayout).filter(MapLayout.id == 'map-main').first()
        if existing_map:
            print("Warehouse map already exists")
            return
        
        # Load YAML file
        yaml_path = Path(__file__).parent.parent / 'maps' / 'warehouse_map.yaml'
        with open(yaml_path, 'r') as f:
            map_data = yaml.safe_load(f)
        
        # Create map layout
        map_layout = MapLayout(
            id='map-main',
            name=map_data['name']
        )
        db.add(map_layout)
        db.flush()
        
        print(f"Created map layout: {map_layout.name}")
        
        # Create zones
        for zone_data in map_data.get('zones', []):
            # Calculate bounding box from polygon
            polygon = zone_data['polygon']
            xs = [p[0] for p in polygon]
            ys = [p[1] for p in polygon]
            
            x = min(xs)
            y = min(ys)
            width = max(xs) - min(xs)
            height = max(ys) - min(ys)
            
            zone = Zone(
                id=zone_data['id'],
                name=zone_data['name'],
                type=zone_data['type'],
                max_allowed_speed=zone_data.get('max_speed', 2.0),
                restricted=zone_data.get('restricted', False),
                map_layout_id='map-main',
                x=x,
                y=y,
                width=width,
                height=height
            )
            db.add(zone)
            print(f"  Created zone: {zone.name} ({zone.type})")
        
        # Create waypoints
        for wp_data in map_data.get('waypoints', []):
            waypoint = Waypoint(
                id=wp_data['id'],
                x=wp_data['x'],
                y=wp_data['y'],
                orientation_deg=wp_data.get('orientation', 0.0),
                zone_id=wp_data.get('zone_id'),
                map_layout_id='map-main'
            )
            db.add(waypoint)
            print(f"  Created waypoint: {wp_data.get('name', wp_data['id'])}")
        
        db.commit()
        print(f"\nSuccessfully loaded warehouse map with {len(map_data.get('zones', []))} zones and {len(map_data.get('waypoints', []))} waypoints")
        
    except Exception as e:
        print(f"Error loading warehouse map: {e}")
        db.rollback()
        raise
    finally:
        db.close()

if __name__ == '__main__':
    load_warehouse_map()
