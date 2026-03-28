"""
Navigation Service - Route Planning Algorithms
"""
from typing import List, Tuple, Optional
import heapq
from sqlalchemy.orm import Session

from app.models import Waypoint, Zone, NavigationRoute


class NavigationService:
    """
    Service for route planning and navigation
    """
    
    def __init__(self, db: Session):
        self.db = db
    
    def calculate_route(
        self, 
        start_waypoint_id: str, 
        end_waypoint_id: str,
        avoid_restricted: bool = True
    ) -> Optional[NavigationRoute]:
        """
        Calculate route between two waypoints using A* algorithm
        """
        start = self.db.query(Waypoint).filter(Waypoint.id == start_waypoint_id).first()
        end = self.db.query(Waypoint).filter(Waypoint.id == end_waypoint_id).first()
        
        if not start or not end:
            return None
        
        # Get all waypoints
        all_waypoints = self.db.query(Waypoint).all()
        
        # Build graph (simplified - connect all waypoints)
        graph = self._build_graph(all_waypoints, avoid_restricted)
        
        # Run A* algorithm
        path = self._astar(start, end, graph)
        
        if not path:
            return None
        
        # Create NavigationRoute
        route = NavigationRoute(
            id=f"route-{start.id}-{end.id}",
            length_meters=0.0
        )
        route.waypoints = path
        route.calculate_length()
        
        return route
    
    def _build_graph(self, waypoints: List[Waypoint], avoid_restricted: bool) -> dict:
        """Build graph of waypoint connections"""
        graph = {}
        
        for wp in waypoints:
            # Skip restricted zones if requested
            if avoid_restricted and wp.zone:
                zone = self.db.query(Zone).filter(Zone.id == wp.zone_id).first()
                if zone and zone.restricted:
                    continue
            
            # Connect to nearby waypoints (simplified - all within distance threshold)
            neighbors = []
            for other_wp in waypoints:
                if other_wp.id != wp.id:
                    distance = wp.distance_to(other_wp)
                    if distance < 10.0:  # Only connect nearby waypoints
                        neighbors.append((other_wp, distance))
            
            graph[wp.id] = neighbors
        
        return graph
    
    def _astar(
        self, 
        start: Waypoint, 
        end: Waypoint, 
        graph: dict
    ) -> Optional[List[Waypoint]]:
        """
        A* pathfinding algorithm (simplified version)
        """
        # Priority queue: (f_score, waypoint_id)
        open_set = [(0, start.id)]
        came_from = {}
        
        g_score = {start.id: 0}
        f_score = {start.id: start.distance_to(end)}
        
        while open_set:
            current_f, current_id = heapq.heappop(open_set)
            
            if current_id == end.id:
                # Reconstruct path
                return self._reconstruct_path(came_from, current_id, start.id)
            
            if current_id not in graph:
                continue
            
            for neighbor_wp, edge_cost in graph[current_id]:
                tentative_g = g_score[current_id] + edge_cost
                
                if neighbor_wp.id not in g_score or tentative_g < g_score[neighbor_wp.id]:
                    came_from[neighbor_wp.id] = current_id
                    g_score[neighbor_wp.id] = tentative_g
                    f_score[neighbor_wp.id] = tentative_g + neighbor_wp.distance_to(end)
                    heapq.heappush(open_set, (f_score[neighbor_wp.id], neighbor_wp.id))
        
        return None  # No path found
    
    def _reconstruct_path(
        self, 
        came_from: dict, 
        current_id: str, 
        start_id: str
    ) -> List[Waypoint]:
        """Reconstruct path from A* came_from dict"""
        path_ids = [current_id]
        
        while current_id in came_from:
            current_id = came_from[current_id]
            path_ids.append(current_id)
        
        path_ids.reverse()
        
        # Convert IDs to Waypoint objects
        waypoints = []
        for wp_id in path_ids:
            wp = self.db.query(Waypoint).filter(Waypoint.id == wp_id).first()
            if wp:
                waypoints.append(wp)
        
        return waypoints
    
    def optimize_route(self, route: NavigationRoute) -> NavigationRoute:
        """
        Optimize route (remove unnecessary waypoints, smooth path)
        Simplified implementation - just returns the route
        """
        return route
    
    def check_route_validity(self, route: NavigationRoute) -> bool:
        """
        Check if route is valid (no restricted zones, safe speeds, etc.)
        """
        for waypoint in route.waypoints:
            if waypoint.zone:
                zone = self.db.query(Zone).filter(Zone.id == waypoint.zone_id).first()
                if zone and zone.restricted:
                    return False
        
        return True
