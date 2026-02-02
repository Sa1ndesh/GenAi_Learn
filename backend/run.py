"""
Main application entry point
"""
from app import create_app
import os

app = create_app()

if __name__ == '__main__':
    port = int(os.getenv('PORT', 5000))
    host = os.getenv('HOST', '0.0.0.0')
    debug = os.getenv('FLASK_ENV', 'development') == 'development'
    
    print(f"\n🚀 GenAI Learning Assistant Backend")
    print(f"📍 Running on http://{host}:{port}")
    print(f"🔑 Gemini API configured: {bool(os.getenv('GEMINI_API_KEY'))}")
    print(f"\n✨ Ready to serve!\n")
    
    app.run(host=host, port=port, debug=debug)
