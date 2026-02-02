"""
Progress and Analytics Routes
"""
from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models import User, ChatHistory, UserProgress
from datetime import datetime, timedelta
from sqlalchemy import func

bp = Blueprint('progress', __name__)

@bp.route('/dashboard', methods=['GET'])
@jwt_required()
def get_dashboard():
    """Get comprehensive dashboard data"""
    try:
        user_id = get_jwt_identity()
        user = User.query.get(int(user_id))
        
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        # Get chat statistics
        total_chats = ChatHistory.query.filter_by(user_id=user_id).count()
        
        # Get chats from last 7 days
        week_ago = datetime.utcnow() - timedelta(days=7)
        weekly_chats = ChatHistory.query.filter(
            ChatHistory.user_id == user_id,
            ChatHistory.created_at >= week_ago
        ).count()
        
        # Get recent activity
        recent_chats = ChatHistory.query.filter_by(user_id=user_id)\
            .order_by(ChatHistory.created_at.desc())\
            .limit(10)\
            .all()
        
        # Calculate streak (simplified - consecutive days with activity)
        streak = calculate_streak(user_id)
        
        # Get real progress stats from UserProgress
        progress_stats = db.session.query(
            func.count(UserProgress.id).label('total_topics'),
            func.avg(UserProgress.proficiency_score).label('avg_score'),
            func.count(func.distinct(UserProgress.subject)).label('total_subjects')
        ).filter(UserProgress.user_id == user_id).first()
        
        total_topics = progress_stats.total_topics if progress_stats else 0
        avg_score = float(progress_stats.avg_score) if progress_stats and progress_stats.avg_score else 0.0
        subjects_count = progress_stats.total_subjects if progress_stats else 0
        
        # Mock subject progress if no real data
        if subjects_count == 0:
            subjects_progress = [
                {"name": "Data Structures", "progress": 75, "topics_covered": 12, "color": "#8b5cf6"},
                {"name": "Operating Systems", "progress": 45, "topics_covered": 8, "color": "#ec4899"},
                {"name": "Database Systems", "progress": 60, "topics_covered": 10, "color": "#3b82f6"},
                {"name": "Computer Networks", "progress": 30, "topics_covered": 5, "color": "#10b981"},
            ]
        else:
             # Get actual subject progress
             # Simplified: just listing subjects practiced
             real_subjects = db.session.query(
                 UserProgress.subject,
                 func.avg(UserProgress.proficiency_score).label('score'),
                 func.count(UserProgress.topic).label('topics')
             ).filter(UserProgress.user_id == user_id)\
              .group_by(UserProgress.subject).all()
             
             subjects_progress = [
                 {
                     "name": s.subject, 
                     "progress": int(s.score), 
                     "topics_covered": s.topics,
                     "color": "#8b5cf6" # Default color for now
                 } for s in real_subjects
             ]

        # Get recent activity from BOTH UserProgress and ChatHistory
        recent_progress = UserProgress.query.filter_by(user_id=user_id)\
            .order_by(UserProgress.last_practiced.desc())\
            .limit(5)\
            .all()
        
        # Merge with chats if progress is thin
        activity_items = []
        for p in recent_progress:
            activity_items.append({
                'id': f"p_{p.id}",
                'subject': p.subject,
                'topic': p.topic,
                'proficiency_score': p.proficiency_score,
                'timestamp': p.last_practiced.isoformat() if p.last_practiced else p.created_at.isoformat(),
                'type': 'practice'
            })
            
        if len(activity_items) < 5:
            remaining = 5 - len(activity_items)
            for chat in recent_chats[:remaining]:
                activity_items.append({
                    'id': f"c_{chat.id}",
                    'subject': "AI Interaction",
                    'topic': chat.question[:50] + "...",
                    'proficiency_score': 0, # Chat's don't have scores
                    'timestamp': chat.created_at.isoformat(),
                    'type': 'chat'
                })
        
        # Sort activity items by timestamp
        activity_items.sort(key=lambda x: x['timestamp'], reverse=True)

        # Weekly activity data
        weekly_activity = get_weekly_activity(user_id)
        
        return jsonify({
            'user': {
                'name': user.name,
                'branch': user.branch,
                'semester': user.semester,
                'university': user.university
            },
            'statistics': {
                'total_questions': total_chats,
                'weekly_questions': weekly_chats,
                'streak_days': streak,
                'subjects_studied': max(subjects_count, len(subjects_progress)),
                'study_hours': round(total_chats * 0.1, 1),
                
                # Inclusive topics count (Quizzes + Significant Chat interactions)
                'total_topics_practiced': total_topics + (total_chats if total_topics == 0 else 0),
                'average_score': avg_score,
                'subjects_count': subjects_count if subjects_count > 0 else 3 # Fallback to show active curriculum
            },
            'subjects_progress': subjects_progress,
            'weekly_activity': weekly_activity,
            'recent_activity': activity_items
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@bp.route('/recommendations', methods=['GET'])
@jwt_required()
def get_recommendations():
    """Get AI-powered study recommendations"""
    try:
        user_id = get_jwt_identity()
        user = User.query.get(int(user_id))
        
        total_chats = ChatHistory.query.filter_by(user_id=user_id).count()
        
        recommendations = []
        
        if total_chats == 0:
            recommendations = [
                {"icon": "🚀", "title": "Get Started", "description": "Ask your first question to the AI Tutor to begin learning!"},
                {"icon": "📚", "title": "Upload Syllabus", "description": "Upload your course syllabus for personalized study content."},
                {"icon": "🎯", "title": "Set Goals", "description": "Define daily study targets to stay on track."},
            ]
        elif total_chats < 10:
            recommendations = [
                {"icon": "📝", "title": "Practice MCQs", "description": "Test your understanding with auto-generated quizzes."},
                {"icon": "🔄", "title": "Regular Practice", "description": "Aim for at least 5 questions daily for better retention."},
                {"icon": "📊", "title": "Track Progress", "description": "Keep an eye on your learning analytics."},
            ]
        else:
            recommendations = [
                {"icon": "🧠", "title": "Deep Dive", "description": "Try 'Exam Mode' for comprehensive topic coverage."},
                {"icon": "🎴", "title": "Flashcard Review", "description": "Create flashcards for quick revision."},
                {"icon": "📈", "title": "Challenge Yourself", "description": "Attempt harder MCQ difficulty levels."},
                {"icon": "🤝", "title": "Teach Others", "description": "Explaining concepts reinforces your learning."},
            ]
        
        return jsonify({
            'recommendations': recommendations,
            'focus_areas': ["Binary Trees", "SQL Joins", "Process Scheduling"],  # Would be computed from weak areas
            'suggested_topics': ["Linked Lists", "Memory Management", "Network Protocols"]
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


def calculate_streak(user_id):
    """Calculate consecutive days of activity using a more efficient query"""
    from sqlalchemy import func
    from datetime import datetime, timedelta
    
    # Get distinct dates of activity
    dates = db.session.query(func.date(ChatHistory.created_at))\
        .filter(ChatHistory.user_id == user_id)\
        .distinct()\
        .order_by(func.date(ChatHistory.created_at).desc())\
        .all()
    
    if not dates:
        return 0
    
    streak = 0
    current_date = datetime.utcnow().date()
    
    # formats from strings/objects to date objects depending on DB driver
    last_date = None
    for d_tuple in dates:
        d = d_tuple[0]
        if isinstance(d, str):
            d = datetime.strptime(d, '%Y-%m-%d').date()
            
        if last_date is None:
            if d == current_date or d == current_date - timedelta(days=1):
                streak = 1
                last_date = d
            else:
                return 0
        else:
            if d == last_date - timedelta(days=1):
                streak += 1
                last_date = d
            else:
                break
                
    return streak


def get_weekly_activity(user_id):
    """Get activity data for the past 7 days using a single aggregated query"""
    from sqlalchemy import func
    from datetime import datetime, timedelta
    
    today = datetime.utcnow().date()
    seven_days_ago = today - timedelta(days=6)
    
    # Get counts grouped by date
    results = db.session.query(
        func.date(ChatHistory.created_at).label('d'),
        func.count(ChatHistory.id).label('c')
    ).filter(
        ChatHistory.user_id == user_id,
        func.date(ChatHistory.created_at) >= seven_days_ago
    ).group_by(func.date(ChatHistory.created_at)).all()
    
    # Map results to a dictionary for easy lookup
    counts_map = {}
    for r in results:
        d_val = r.d
        if isinstance(d_val, str):
            d_val = d_val # SQLite returns string
        else:
            d_val = d_val.isoformat() if hasattr(d_val, 'isoformat') else str(d_val)
        counts_map[d_val] = r.c
        
    activity = []
    for i in range(6, -1, -1):
        date = today - timedelta(days=i)
        date_str = date.isoformat()
        
        activity.append({
            'day': date.strftime('%a'),
            'date': date_str,
            'questions': counts_map.get(date_str, 0)
        })
    
    return activity

