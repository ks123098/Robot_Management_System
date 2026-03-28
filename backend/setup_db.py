from app.database import init_db
from app.init_warehouse_map import load_warehouse_map
from app.init_robots import create_robots
import time

def setup():
    print("Initializing database...")
    init_db()
    
    print("\nLoading warehouse map...")
    try:
        load_warehouse_map()
    except Exception as e:
        print(f"Map load error (might already exist): {e}")

    print("\nCreating robots...")
    try:
        create_robots()
    except Exception as e:
        print(f"Robot create error: {e}")
        
    print("\n✅ Setup complete!")

if __name__ == "__main__":
    setup()
