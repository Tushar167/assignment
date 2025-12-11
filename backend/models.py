from mongoengine import Document, StringField, EmailField, DateTimeField, BooleanField

class User(Document):
    email = EmailField(required=True, unique=True)
    password = StringField()
    google_id = StringField(required=False)
    email_verified = BooleanField(default=False)
    
    meta = {
        'collection': "users",
        'indexes': [
            {'fields': ['email'], 'unique': True},
            {'fields': ['google_id'], 'unique': True},
        ]
    }
    
    def to_dict(self):
        return {
            "id": str(self.id),
            "email": self.email,
            "google_id": self.google_id,
            "email_verified": self.email_verified,
        }
