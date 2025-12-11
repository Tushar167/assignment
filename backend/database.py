from mongoengine import connect, disconnect
from config import MONGODB_URL
import logging

logger = logging.getLogger(__name__)

def connect_to_db():
    try:
        connect(host=MONGODB_URL)
        logger.info(f"✓ Connected to MongoDB successfully!")
        print(f"✓ Connected to MongoDB: {MONGODB_URL}")
        return True
    except Exception as e:
        logger.error(f"✗ Failed to connect to MongoDB: {e}")
        print(f"✗ Failed to connect to MongoDB: {e}")
        return False

def disconnect_from_db():
    try:
        disconnect()
        logger.info("✓ Disconnected from MongoDB")
        print("✓ Disconnected from MongoDB")
    except Exception as e:
        logger.error(f"✗ Failed to disconnect from MongoDB: {e}")
        print(f"✗ Failed to disconnect: {e}")

