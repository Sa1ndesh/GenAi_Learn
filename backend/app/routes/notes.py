"""
Notes Generation Routes
"""
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models import User
from app.services.rag_service import rag_service
from app.services.genai_service import genai_service

bp = Blueprint('notes', __name__)

@bp.route('/generate', methods=['POST'])
@jwt_required()
def generate_notes():
    """Generate structured study notes for a topic"""
    try:
        user_id = get_jwt_identity()
        user = User.query.get(int(user_id))
        
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        data = request.get_json()
        topic = data.get('topic')
        subject = data.get('subject', '')
        note_type = data.get('type', 'detailed')  # detailed, summary, flashcards
        
        if not topic:
            return jsonify({'error': 'Topic is required'}), 400
        
        # Get context from RAG
        context = rag_service.get_context_for_query(
            query=topic,
            university=user.university,
            branch=user.branch,
            semester=user.semester,
            subject=subject,
            top_k=5
        )
        
        # Generate notes based on type
        if note_type == 'flashcards':
            notes = genai_service.generate_flashcards(
                topic=topic,
                context=context,
                count=10
            )
        elif note_type == 'summary':
            notes = genai_service.generate_summary_notes(
                topic=topic,
                context=context
            )
        else:  # detailed
            notes = genai_service.generate_detailed_notes(
                topic=topic,
                context=context,
                branch=user.branch or "Engineering"
            )
        
        return jsonify({
            'topic': topic,
            'type': note_type,
            'notes': notes,
            'generated_at': 'now'
        }), 200
        
    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500


@bp.route('/history', methods=['GET'])
@jwt_required()
def get_notes_history():
    """Get previously generated notes"""
    try:
        # This would fetch from database in production
        return jsonify({
            'notes': [],
            'message': 'Notes history feature coming soon'
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500
