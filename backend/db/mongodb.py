import os
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv

load_dotenv()

MONGODB_URL = os.getenv("MONGODB_URL")
DATABASE_NAME = os.getenv("DATABASE_NAME")
SECRET_KEY = os.getenv("SECRET_KEY")
ALGORITHM = os.getenv("ALGORITHM")
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", 30))

client: AsyncIOMotorClient = None
db = None


async def connect_to_mongodb():
    global client, db
    try:
        client = AsyncIOMotorClient(MONGODB_URL)
        db = client[DATABASE_NAME]

        # Test connection
        await client.admin.command("ping")

        print(f"✅ Connected to MongoDB: {DATABASE_NAME}")

        # Create unique index for email
        await db.users.create_index("email", unique=True)

    except Exception as e:
        print("❌ MongoDB Connection Error:", e)
        raise e


async def close_mongodb_connection():
    global client
    if client:
        client.close()
        print("🔌 MongoDB connection closed")


# ✅ THIS WAS MISSING
def get_db():
    return db