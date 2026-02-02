"""
MCQ Generation and Practice Routes
"""
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models import User, UserProgress
from datetime import datetime
from app.services.rag_service import rag_service
from app.services.genai_service import genai_service
import json
import re

def clean_json_response(text):
    """Clean common AI JSON formatting issues"""
    if not text:
        return ""
    
    # 1. Extract JSON from markdown backticks if present
    content = text.strip()
    if '```' in content:
        json_match = re.search(r'```(?:json)?\s*(.*?)```', content, re.DOTALL)
        if json_match:
            content = json_match.group(1).strip()
    
    # 2. Extract content between first [ and last ]
    start = content.find('[')
    end = content.rfind(']')
    if start != -1 and end != -1:
        content = content[start:end+1]
    
    # 3. Remove trailing commas (Gemini sometimes adds them)
    # This regex looks for a comma followed by closing bracket/brace
    content = re.sub(r',\s*([\]}])', r'\1', content)
    
    # 4. Remove comments if any (though unlikely in AI JSON)
    content = re.sub(r'//.*?\n|/\*.*?\*/', '', content, flags=re.S)
    
    return content

bp = Blueprint('mcq', __name__)

@bp.route('/generate', methods=['POST'])
@jwt_required()
def generate_mcqs():
    """Generate MCQs for a given topic"""
    try:
        user_id = get_jwt_identity()
        user = User.query.get(int(user_id))
        
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        data = request.get_json()
        topic = data.get('topic')
        subject = data.get('subject', '')
        difficulty = data.get('difficulty', 'medium')  # easy, medium, hard
        count = min(data.get('count', 5), 20)  # Max 20 questions
        
        if not topic:
            return jsonify({'error': 'Topic is required'}), 400
        
        print(f"DEBUG: Generating MCQs for topic: {topic}")
        # Get context from RAG
        context = rag_service.get_context_for_query(
            query=topic,
            university=user.university,
            branch=user.branch,
            semester=user.semester,
            subject=subject,
            top_k=5
        )
        print(f"DEBUG: Context length: {len(context)}")
        
        # Generate MCQs
        mcqs_json = genai_service.generate_mcqs(
            topic=topic,
            context=context,
            difficulty=difficulty,
            count=count
        )
        print(f"DEBUG: Raw AI Response length: {len(mcqs_json) if mcqs_json else 0}")
        
        # Parse the JSON response
        try:
            clean_content = clean_json_response(mcqs_json)
            mcqs = json.loads(clean_content)
        except (json.JSONDecodeError, AttributeError, Exception) as e:
            print(f"MCQ Parse Error: {str(e)}")
            print(f"FULL Response: {mcqs_json}")
            return jsonify({'error': f'Failed to parse generated MCQs: {str(e)}'}), 500
        
        return jsonify({
            'topic': topic,
            'difficulty': difficulty,
            'count': len(mcqs),
            'questions': mcqs
        }), 200
        
    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500


@bp.route('/submit', methods=['POST'])
@jwt_required()
def submit_answers():
    """Submit MCQ answers and get results"""
    try:
        user_id = get_jwt_identity()
        data = request.get_json()
        
        questions = data.get('questions', [])
        answers = data.get('answers', {})  # {question_index: selected_option}
        
        if not questions:
            return jsonify({'error': 'Questions are required'}), 400
        
        results = []
        correct_count = 0
        
        for idx, question in enumerate(questions):
            user_answer = answers.get(str(idx))
            correct_answer = question.get('correct')
            is_correct = user_answer == correct_answer
            
            if is_correct:
                correct_count += 1
            
            results.append({
                'question': question.get('question'),
                'user_answer': user_answer,
                'correct_answer': correct_answer,
                'is_correct': is_correct,
                'explanation': question.get('explanation', '')
            })
        
        total = len(questions)
        percentage = round((correct_count / total) * 100, 1) if total > 0 else 0
        
        # Save progress to database
        try:
            topic = data.get('topic', 'General')
            subject = data.get('subject', 'General Practice')
            
            progress = UserProgress(
                user_id=user_id,
                subject=subject,
                topic=topic,
                proficiency_score=percentage,
                last_practiced=datetime.utcnow()
            )
            db.session.add(progress)
            db.session.commit()
        except Exception as db_err:
            db.session.rollback()
            print(f"Error saving practice progress: {str(db_err)}")
            # Don't fail the whole request if DB save fails
        
        return jsonify({
            'total': total,
            'correct': correct_count,
            'incorrect': total - correct_count,
            'percentage': percentage,
            'grade': get_grade(percentage),
            'results': results
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


def get_grade(percentage):
    """Get letter grade based on percentage"""
    if percentage >= 90:
        return 'A+'
    elif percentage >= 80:
        return 'A'
    elif percentage >= 70:
        return 'B'
    elif percentage >= 60:
        return 'C'
    elif percentage >= 50:
        return 'D'
    else:
        return 'F'

