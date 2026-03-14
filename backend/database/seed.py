from sqlalchemy.orm import Session
from database.models import HCP, Product
from database.connection import engine, SessionLocal, Base


def seed_database():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    try:
        if db.query(HCP).count() > 0:
            print("Database already seeded.")
            return

        hcps = [
            HCP(
                first_name="Rajesh", last_name="Sharma",
                specialty="Cardiology", organization="Apollo Hospitals",
                email="rajesh.sharma@apollo.com", phone="+91-9876543210",
                address="Delhi, India"
            ),
            HCP(
                first_name="Priya", last_name="Patel",
                specialty="Oncology", organization="Tata Memorial Hospital",
                email="priya.patel@tata.com", phone="+91-9876543211",
                address="Mumbai, India"
            ),
            HCP(
                first_name="Amit", last_name="Gupta",
                specialty="Neurology", organization="AIIMS",
                email="amit.gupta@aiims.com", phone="+91-9876543212",
                address="New Delhi, India"
            ),
            HCP(
                first_name="Sneha", last_name="Reddy",
                specialty="Endocrinology", organization="Fortis Healthcare",
                email="sneha.reddy@fortis.com", phone="+91-9876543213",
                address="Bangalore, India"
            ),
            HCP(
                first_name="Vikram", last_name="Singh",
                specialty="Pulmonology", organization="Max Super Speciality",
                email="vikram.singh@max.com", phone="+91-9876543214",
                address="Gurugram, India"
            ),
        ]

        products = [
            Product(name="Cardiolex", category="Cardiovascular", description="Beta-blocker for hypertension management"),
            Product(name="OncoShield", category="Oncology", description="Immunotherapy agent for solid tumors"),
            Product(name="NeuroCalm", category="Neurology", description="Anti-epileptic drug for seizure control"),
            Product(name="GlucoBalance", category="Endocrinology", description="SGLT2 inhibitor for Type 2 diabetes"),
            Product(name="PulmoEase", category="Pulmonology", description="Long-acting bronchodilator for COPD"),
        ]

        db.add_all(hcps)
        db.add_all(products)
        db.commit()
        print("Database seeded successfully with 5 HCPs and 5 Products.")

    except Exception as e:
        db.rollback()
        print(f"Seeding error: {e}")
    finally:
        db.close()


if __name__ == "__main__":
    seed_database()
