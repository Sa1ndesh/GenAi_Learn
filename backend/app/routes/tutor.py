"""
AI Tutor Routes
"""
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models import User, ChatHistory
from app.services.rag_service import rag_service
from app.services.genai_service import genai_service

bp = Blueprint('tutor', __name__)

@bp.route('/ask', methods=['POST'])
@jwt_required()
def ask_question():
    """Ask a question to the AI tutor"""
    try:
        user_id = get_jwt_identity()
        user = User.query.get(int(user_id))
        
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        data = request.get_json()
        question = data.get('question')
        
        if not question:
            return jsonify({'error': 'Question is required'}), 400
        
        # Get context from RAG
        context = rag_service.get_context_for_query(
            query=question,
            university=user.university,
            branch=user.branch,
            semester=user.semester,
            top_k=3
        )
        
        # Generate response using GenAI
        answer = genai_service.generate_exam_focused_response(
            question=question,
            context=context,
            branch=user.branch or "Engineering",
            semester=user.semester or 1
        )
        
        # Save to chat history
        chat = ChatHistory(
            user_id=user_id,
            question=question,
            answer=answer,
            context_used=context,
            language=user.preferred_language
        )
        db.session.add(chat)
        db.session.commit()
        
        return jsonify({
            'question': question,
            'answer': answer,
            'chat_id': chat.id
        }), 200
        
    except Exception as e:
        import traceback
        traceback.print_exc()
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@bp.route('/history', methods=['GET'])
@jwt_required()
def get_history():
    """Get chat history for the user"""
    try:
        user_id = get_jwt_identity()
        
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        
        pagination = ChatHistory.query.filter_by(user_id=user_id)\
            .order_by(ChatHistory.created_at.desc())\
            .paginate(page=page, per_page=per_page, error_out=False)
        
        return jsonify({
            'chats': [chat.to_dict() for chat in pagination.items],
            'total': pagination.total,
            'page': page,
            'per_page': per_page,
            'pages': pagination.pages
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@bp.route('/history/<int:chat_id>', methods=['DELETE'])
@jwt_required()
def delete_chat(chat_id):
    """Delete a chat from history"""
    try:
        user_id = get_jwt_identity()
        
        chat = ChatHistory.query.filter_by(id=chat_id, user_id=user_id).first()
        
        if not chat:
            return jsonify({'error': 'Chat not found'}), 404
        
        db.session.delete(chat)
        db.session.commit()
        
        return jsonify({'message': 'Chat deleted successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500
