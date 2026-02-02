"""
Syllabus Upload and Management Routes
"""
from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity
from werkzeug.utils import secure_filename
from app import db
from app.models import User
from app.services.rag_service import rag_service
import os
import PyPDF2
import pdfplumber
from datetime import datetime

bp = Blueprint('syllabus', __name__)

ALLOWED_EXTENSIONS = {'pdf'}

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


def extract_text_from_pdf(filepath):
    """Extract text from PDF using multiple methods"""
    text = ""
    
    # Try pdfplumber first (better for complex layouts)
    try:
        with pdfplumber.open(filepath) as pdf:
            for page in pdf.pages:
                page_text = page.extract_text()
                if page_text:
                    text += page_text + "\n\n"
    except Exception as e:
        print(f"pdfplumber failed: {e}")
    
    # Fallback to PyPDF2 if pdfplumber didn't extract much
    if len(text.strip()) < 100:
        try:
            with open(filepath, 'rb') as file:
                reader = PyPDF2.PdfReader(file)
                for page in reader.pages:
                    page_text = page.extract_text()
                    if page_text:
                        text += page_text + "\n\n"
        except Exception as e:
            print(f"PyPDF2 failed: {e}")
    
    return text.strip()


def chunk_text(text, chunk_size=1000, overlap=200):
    """Split text into overlapping chunks"""
    chunks = []
    start = 0
    
    while start < len(text):
        end = start + chunk_size
        chunk = text[start:end]
        
        # Try to break at sentence end
        if end < len(text):
            last_period = chunk.rfind('.')
            if last_period > chunk_size // 2:
                end = start + last_period + 1
                chunk = text[start:end]
        
        chunks.append(chunk.strip())
        start = end - overlap
    
    return chunks


@bp.route('/upload', methods=['POST'])
@jwt_required()
def upload_syllabus():
    """Upload and process a syllabus PDF"""
    try:
        user_id = get_jwt_identity()
        user = User.query.get(int(user_id))
        
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        if 'file' not in request.files:
            return jsonify({'error': 'No file provided'}), 400
        
        file = request.files['file']
        
        if file.filename == '':
            return jsonify({'error': 'No file selected'}), 400
        
        if not allowed_file(file.filename):
            return jsonify({'error': 'Only PDF files are allowed'}), 400
        
        # Get metadata
        subject = request.form.get('subject', 'General')
        description = request.form.get('description', '')
        
        # Create upload directory if not exists
        upload_folder = current_app.config.get('UPLOAD_FOLDER', './data/syllabus')
        os.makedirs(upload_folder, exist_ok=True)
        
        # Save file
        filename = secure_filename(file.filename)
        timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
        unique_filename = f"{timestamp}_{filename}"
        filepath = os.path.join(upload_folder, unique_filename)
        file.save(filepath)
        
        # Extract text from PDF
        text = extract_text_from_pdf(filepath)
        
        if not text:
            return jsonify({'error': 'Could not extract text from PDF'}), 400
        
        # Chunk the text
        chunks = chunk_text(text)
        
        # Add to vector database
        documents = []
        metadatas = []
        ids = []
        
        for i, chunk in enumerate(chunks):
            documents.append(chunk)
            metadatas.append({
                'source': unique_filename,
                'subject': subject,
                'university': user.university or 'Unknown',
                'branch': user.branch or 'Unknown',
                'semester': user.semester or 0,
                'chunk_index': i,
                'uploaded_by': user_id,
                'uploaded_at': datetime.utcnow().isoformat()
            })
            ids.append(f"{unique_filename}_chunk_{i}")
        
        # Generate embeddings and add to collection
        embeddings = rag_service.embedding_model.encode(documents).tolist()
        
        rag_service.collection.add(
            documents=documents,
            embeddings=embeddings,
            metadatas=metadatas,
            ids=ids
        )
        
        return jsonify({
            'message': 'Syllabus uploaded and indexed successfully',
            'filename': unique_filename,
            'subject': subject,
            'chunks_created': len(chunks),
            'text_length': len(text)
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@bp.route('/list', methods=['GET'])
@jwt_required()
def list_syllabi():
    """List all uploaded syllabus documents"""
    try:
        user_id = get_jwt_identity()
        user = User.query.get(int(user_id))
        
        # Get documents from vector store
        # Note: ChromaDB doesn't have a direct "list all" - we query with empty filter
        try:
            results = rag_service.collection.get(
                where={"university": user.university} if user.university else None,
                limit=100
            )
            
            # Group by source filename
            documents = {}
            for i, metadata in enumerate(results.get('metadatas', [])):
                source = metadata.get('source', 'Unknown')
                if source not in documents:
                    documents[source] = {
                        'filename': source,
                        'subject': metadata.get('subject', 'Unknown'),
                        'chunks': 0,
                        'uploaded_at': metadata.get('uploaded_at', 'Unknown')
                    }
                documents[source]['chunks'] += 1
            
            doc_list = list(documents.values())
            
        except Exception as e:
            doc_list = []
        
        return jsonify({
            'documents': doc_list,
            'total': len(doc_list)
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@bp.route('/delete/<filename>', methods=['DELETE'])
@jwt_required()
def delete_syllabus(filename):
    """Delete a syllabus document"""
    try:
        user_id = get_jwt_identity()
        
        # Delete from vector store
        rag_service.collection.delete(
            where={"source": filename}
        )
        
        # Delete file from disk
        upload_folder = current_app.config.get('UPLOAD_FOLDER', './data/syllabus')
        filepath = os.path.join(upload_folder, filename)
        if os.path.exists(filepath):
            os.remove(filepath)
        
        return jsonify({
            'message': 'Syllabus deleted successfully'
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

