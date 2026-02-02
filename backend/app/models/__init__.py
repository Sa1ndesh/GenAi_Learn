"""
Database Models
"""
from app import db
from datetime import datetime
from werkzeug.security import generate_password_hash, check_password_hash

class User(db.Model):
    """User model for authentication and profile"""
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(255), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    full_name = db.Column(db.String(255), nullable=False)
    university = db.Column(db.String(255))
    branch = db.Column(db.String(100))
    semester = db.Column(db.Integer)
    preferred_language = db.Column(db.String(10), default='en')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    chat_history = db.relationship('ChatHistory', backref='user', lazy=True, cascade='all, delete-orphan')
    progress = db.relationship('UserProgress', backref='user', lazy=True, cascade='all, delete-orphan')
    
    def set_password(self, password):
        """Hash and set password"""
        self.password_hash = generate_password_hash(password)
    
    def check_password(self, password):
        """Check if password matches hash"""
        return check_password_hash(self.password_hash, password)
    
    @property
    def name(self):
        """Alias for full_name for frontend compatibility"""
        return self.full_name
    
    def to_dict(self):
        """Convert user to dictionary"""
        return {
            'id': self.id,
            'email': self.email,
            'name': self.full_name,  # Frontend uses 'name'
            'full_name': self.full_name,
            'university': self.university,
            'branch': self.branch,
            'semester': self.semester,
            'preferred_language': self.preferred_language,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }


class SyllabusDocument(db.Model):
    """Syllabus document model"""
    __tablename__ = 'syllabus_documents'
    
    id = db.Column(db.Integer, primary_key=True)
    university = db.Column(db.String(255), nullable=False)
    branch = db.Column(db.String(100), nullable=False)
    semester = db.Column(db.Integer, nullable=False)
    subject = db.Column(db.String(255), nullable=False)
    file_path = db.Column(db.String(500), nullable=False)
    uploaded_at = db.Column(db.DateTime, default=datetime.utcnow)
    processed = db.Column(db.Boolean, default=False)
    
    def to_dict(self):
        """Convert document to dictionary"""
        return {
            'id': self.id,
            'university': self.university,
            'branch': self.branch,
            'semester': self.semester,
            'subject': self.subject,
            'uploaded_at': self.uploaded_at.isoformat() if self.uploaded_at else None,
            'processed': self.processed
        }


class ChatHistory(db.Model):
    """Chat history model"""
    __tablename__ = 'chat_history'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    question = db.Column(db.Text, nullable=False)
    answer = db.Column(db.Text, nullable=False)
    context_used = db.Column(db.Text)
    language = db.Column(db.String(10))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        """Convert chat to dictionary"""
        return {
            'id': self.id,
            'question': self.question,
            'answer': self.answer,
            'language': self.language,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }


class UserProgress(db.Model):
    """User progress tracking model"""
    __tablename__ = 'user_progress'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    subject = db.Column(db.String(255), nullable=False)
    topic = db.Column(db.String(255), nullable=False)
    proficiency_score = db.Column(db.Float, default=0.0)
    last_practiced = db.Column(db.DateTime)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        """Convert progress to dictionary"""
        return {
            'id': self.id,
            'subject': self.subject,
            'topic': self.topic,
            'proficiency_score': self.proficiency_score,
            'last_practiced': self.last_practiced.isoformat() if self.last_practiced else None
        }
