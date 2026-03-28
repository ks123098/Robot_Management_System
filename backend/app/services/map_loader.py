"""
Map Loader Service - Load maps from YAML files
"""
import yaml
from typing import Dict, List
from pathlib import Path
from sqlalchemy.orm import Session

from app.models import MapLayout, Zone, Waypoint, ChargingStation


class MapLoaderService:
    """
    Service for loading map configurations from YAML files
    """
    
    def __init__(self, db: Session):
        self.db = db
    
    def load_from_yaml(self, yaml_path: str) -> MapLayout:
        """
        Load map configuration from YAML file
        """
        with open(yaml_path, 'r', encoding='utf-8') as file:
            map_data = yaml.safe_load(file)
        
        # Create MapLayout
        map_layout = MapLayout(
            id=f"map-{map_data['name'].lower().replace(' ', '-')}",
            name=map_data['name']
        )
        self.db.add(map_layout)
        self.db.flush()  # Get the ID
        
        # Create Zones
        zone_map = {}
        for zone_data in map_data.get('zones', []):
            zone = Zone(
                id=zone_data['id'],
                name=zone_data['name'],
                type=zone_data['type'],
                max_allowed_speed=zone_data['max_speed'],
                restricted=zone_data['restricted'],
                map_layout_id=map_layout.id
            )
            self.db.add(zone)
            zone_map[zone.id] = zone
        
        self.db.flush()
        
        # Create Waypoints
        waypoint_map = {}
        for wp_data in map_data.get('waypoints', []):
            waypoint = Waypoint(
                id=wp_data['id'],
                x=wp_data['x'],
                y=wp_data['y'],
                orientation_deg=wp_data['orientation'],
                zone_id=wp_data.get('zone_id'),
                map_layout_id=map_layout.id
            )
            self.db.add(waypoint)
            waypoint_map[waypoint.id] = waypoint
        
        self.db.flush()
        
        # Create Charging Stations
        for cs_data in map_data.get('charging_stations', []):
            station = ChargingStation(
                id=cs_data['id'],
                location_id=cs_data['waypoint_id'],
                capacity=cs_data['capacity'],
                current_robots=[]
            )
            self.db.add(station)
        
        self.db.commit()
        
        print(f"✅ Map loaded: {map_layout.name}")
        print(f"   - Zones: {len(zone_map)}")
        print(f"   - Waypoints: {len(waypoint_map)}")
        print(f"   - Charging Stations: {len(map_data.get('charging_stations', []))}")
        
        return map_layout
    
    def get_map_metadata(self, yaml_path: str) -> Dict:
        """
        Get map metadata without loading into database
        """
        with open(yaml_path, 'r', encoding='utf-8') as file:
            map_data = yaml.safe_load(file)
        
        return {
            'name': map_data['name'],
            'description': map_data.get('description', ''),
            'dimensions': map_data.get('dimensions', {}),
            'zone_count': len(map_data.get('zones', [])),
            'waypoint_count': len(map_data.get('waypoints', [])),
        }


def load_map_from_file(db: Session, yaml_file: str) -> MapLayout:
    """
    Helper function to load map from YAML file
    """
    loader = MapLoaderService(db)
    return loader.load_from_yaml(yaml_file)
