"""
Flask Application Factory
"""
from flask import Flask
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from flask_sqlalchemy import SQLAlchemy
from dotenv import load_dotenv
import os

# Load environment variables
load_dotenv()

# Initialize extensions
db = SQLAlchemy()
jwt = JWTManager()

def create_app():
    """Create and configure the Flask application"""
    app = Flask(__name__)
    
    # Configuration
    app.config['SECRET_KEY'] = os.getenv('SECRET_KEY', 'dev-secret-key')
    app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv('DATABASE_URL', 'sqlite:///learning_assistant.db')
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    app.config['JWT_SECRET_KEY'] = os.getenv('JWT_SECRET_KEY', 'jwt-secret-key')
    app.config['MAX_CONTENT_LENGTH'] = int(os.getenv('MAX_CONTENT_LENGTH', 16777216))
    app.config['UPLOAD_FOLDER'] = os.getenv('UPLOAD_FOLDER', './data/syllabus')
    
    # Initialize extensions with app
    db.init_app(app)
    jwt.init_app(app)
    
    # Configure CORS
    CORS(app, origins=os.getenv('CORS_ORIGINS', 'http://localhost:5173').split(','))
    
    # Register blueprints
    from app.routes import auth, tutor, notes, mcq, syllabus, progress
    
    app.register_blueprint(auth.bp, url_prefix='/api/auth')
    app.register_blueprint(tutor.bp, url_prefix='/api/tutor')
    app.register_blueprint(notes.bp, url_prefix='/api/notes')
    app.register_blueprint(mcq.bp, url_prefix='/api/mcq')
    app.register_blueprint(syllabus.bp, url_prefix='/api/syllabus')
    app.register_blueprint(progress.bp, url_prefix='/api/progress')
    
    # Create database tables
    with app.app_context():
        db.create_all()
    
    @app.route('/')
    def index():
        return {
            'message': 'GenAI Learning Assistant API',
            'version': '1.0.0',
            'status': 'running',
            'gemini_configured': bool(os.getenv('GEMINI_API_KEY'))
        }
    
    @app.route('/health')
    def health():
        return {'status': 'healthy'}
    
    return app
