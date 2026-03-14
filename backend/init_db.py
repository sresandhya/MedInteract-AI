from database.connection import engine, Base
from database.models import HCP, Interaction, InteractionEdit, Product
from database.seed import seed_database

Base.metadata.create_all(bind=engine)
print("Tables created successfully")
seed_database()
