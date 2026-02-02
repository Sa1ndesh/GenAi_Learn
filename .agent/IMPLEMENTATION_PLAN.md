# GenAI-Powered Personalized Learning Assistant - Implementation Plan

## Project Overview
A comprehensive EdTech platform that provides personalized, syllabus-aware, multilingual learning assistance for engineering students using Generative AI and RAG (Retrieval-Augmented Generation).

## Technology Stack

### Frontend
- **Framework**: React with Vite
- **Styling**: Vanilla CSS with modern design system
- **UI Components**: Custom components with glassmorphism and modern aesthetics
- **State Management**: React Context API
- **Routing**: React Router
- **HTTP Client**: Axios

### Backend
- **Framework**: Flask (Python)
- **API**: RESTful API architecture
- **Authentication**: JWT-based authentication
- **Database**: PostgreSQL for user data, SQLite for development
- **Vector Database**: ChromaDB for RAG implementation
- **File Storage**: Local storage with cloud-ready architecture

### GenAI Components
- **LLM Provider**: Google Gemini API (free tier available)
- **Embedding Model**: sentence-transformers (all-MiniLM-L6-v2)
- **RAG Framework**: LangChain
- **Vector Store**: ChromaDB
- **PDF Processing**: PyPDF2, pdfplumber
- **Translation**: Google Translate API (for multilingual support)

### DevOps & Deployment
- **Containerization**: Docker
- **Environment Management**: python-venv, npm
- **Version Control**: Git
- **Documentation**: Markdown

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Frontend (React)                         │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │Dashboard │  │ AI Tutor │  │  Notes   │  │   MCQs   │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
└─────────────────────────────────────────────────────────────┘
                            │
                    ┌───────▼────────┐
                    │   REST API     │
                    └───────┬────────┘
                            │
┌─────────────────────────────────────────────────────────────┐
│                    Backend (Flask)                           │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │   Auth   │  │  User    │  │   RAG    │  │  GenAI   │   │
│  │ Service  │  │ Service  │  │ Service  │  │ Service  │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
└─────────────────────────────────────────────────────────────┘
                            │
        ┌───────────────────┼───────────────────┐
        │                   │                   │
   ┌────▼─────┐      ┌─────▼──────┐     ┌─────▼──────┐
   │PostgreSQL│      │  ChromaDB  │     │   Gemini   │
   │ Database │      │   Vector   │     │    API     │
   └──────────┘      │   Store    │     └────────────┘
                     └────────────┘
```

## Implementation Phases

### Phase 1: Project Setup & Infrastructure (Day 1)
1. Initialize project structure
2. Set up frontend with Vite + React
3. Set up backend with Flask
4. Configure development environment
5. Create design system and CSS variables
6. Set up database schemas

### Phase 2: Core Backend Services (Day 2-3)
1. Implement authentication system (JWT)
2. Create user management endpoints
3. Set up database models and migrations
4. Implement file upload and processing
5. Create syllabus PDF ingestion pipeline
6. Set up ChromaDB vector store

### Phase 3: RAG Implementation (Day 3-4)
1. Implement PDF text extraction
2. Create text chunking and embedding pipeline
3. Set up ChromaDB collections
4. Implement semantic search functionality
5. Integrate Gemini API for response generation
6. Create prompt engineering templates

### Phase 4: Frontend Development (Day 4-6)
1. Create authentication pages (Login/Signup)
2. Build main dashboard
3. Implement AI Tutor chat interface
4. Create notes generation module
5. Build MCQ practice module
6. Implement study path recommendations
7. Add multilingual support UI

### Phase 5: GenAI Features (Day 6-7)
1. Implement context-aware question answering
2. Create exam-focused explanation generator
3. Build automatic notes summarization
4. Implement MCQ generation from syllabus
5. Create adaptive learning path algorithm
6. Add multilingual translation layer

### Phase 6: Testing & Optimization (Day 8)
1. Unit testing for backend services
2. Integration testing for RAG pipeline
3. Frontend component testing
4. Performance optimization
5. Security audit
6. User acceptance testing

### Phase 7: Documentation & Deployment (Day 9)
1. Create user documentation
2. Write technical documentation
3. Create demo video
4. Prepare deployment scripts
5. Deploy to cloud platform (optional)

## Key Features Implementation

### 1. AI Tutor (Chat Interface)
- Real-time chat with AI
- Context-aware responses using RAG
- Syllabus-aligned answers
- Code explanation and examples
- Multilingual support

### 2. Smart Notes Generator
- Upload lecture PDFs
- Generate concise, exam-focused notes
- Highlight key concepts
- Create mind maps and summaries

### 3. MCQ Practice Module
- Auto-generate MCQs from syllabus
- Difficulty levels (Easy, Medium, Hard)
- Instant feedback and explanations
- Track performance and progress

### 4. Personalized Study Path
- Assess student's current knowledge
- Recommend topics to study
- Adaptive difficulty adjustment
- Progress tracking dashboard

### 5. Multilingual Support
- Support for English, Hindi, Kannada, Marathi
- Real-time translation
- Language preference settings

## Database Schema

### Users Table
```sql
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    university VARCHAR(255),
    branch VARCHAR(100),
    semester INTEGER,
    preferred_language VARCHAR(10) DEFAULT 'en',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Syllabus Documents Table
```sql
CREATE TABLE syllabus_documents (
    id SERIAL PRIMARY KEY,
    university VARCHAR(255) NOT NULL,
    branch VARCHAR(100) NOT NULL,
    semester INTEGER NOT NULL,
    subject VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    processed BOOLEAN DEFAULT FALSE
);
```

### Chat History Table
```sql
CREATE TABLE chat_history (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    question TEXT NOT NULL,
    answer TEXT NOT NULL,
    context_used TEXT,
    language VARCHAR(10),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### User Progress Table
```sql
CREATE TABLE user_progress (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    subject VARCHAR(255) NOT NULL,
    topic VARCHAR(255) NOT NULL,
    proficiency_score FLOAT DEFAULT 0.0,
    last_practiced TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## RAG Pipeline Design

### 1. Document Ingestion
```python
# Process syllabus PDFs
1. Upload PDF → Extract text → Clean and preprocess
2. Split into chunks (500-1000 tokens with overlap)
3. Generate embeddings using sentence-transformers
4. Store in ChromaDB with metadata (university, branch, semester, subject)
```

### 2. Query Processing
```python
# When student asks a question
1. Receive question → Detect language
2. Translate to English (if needed)
3. Generate query embedding
4. Semantic search in ChromaDB (top-k=5)
5. Retrieve relevant context chunks
6. Construct prompt with context
7. Send to Gemini API
8. Post-process and translate response
9. Return to user
```

### 3. Prompt Engineering Template
```
You are an expert engineering tutor helping a {semester} semester {branch} student.

Context from syllabus:
{retrieved_context}

Student's question: {question}

Provide a clear, exam-focused explanation that:
1. Directly answers the question
2. Uses examples from the syllabus
3. Highlights key concepts for exams
4. Is easy to understand
5. Includes relevant formulas or code if applicable

Answer:
```

## File Structure

```
GenAi/
├── frontend/
│   ├── public/
│   │   └── assets/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Auth/
│   │   │   ├── Dashboard/
│   │   │   ├── AITutor/
│   │   │   ├── Notes/
│   │   │   ├── MCQ/
│   │   │   └── Common/
│   │   ├── context/
│   │   ├── services/
│   │   ├── styles/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   │   ├── auth_service.py
│   │   │   ├── rag_service.py
│   │   │   ├── genai_service.py
│   │   │   └── translation_service.py
│   │   ├── utils/
│   │   └── config.py
│   ├── data/
│   │   ├── syllabus/
│   │   └── vector_store/
│   ├── requirements.txt
│   ├── run.py
│   └── .env.example
├── docs/
│   ├── API_DOCUMENTATION.md
│   ├── USER_GUIDE.md
│   └── ARCHITECTURE.md
├── docker/
│   ├── Dockerfile.frontend
│   ├── Dockerfile.backend
│   └── docker-compose.yml
├── .gitignore
├── README.md
└── IMPLEMENTATION_PLAN.md
```

## Environment Variables

### Backend (.env)
```
FLASK_APP=run.py
FLASK_ENV=development
SECRET_KEY=your-secret-key
DATABASE_URL=postgresql://user:password@localhost/learning_assistant
GEMINI_API_KEY=your-gemini-api-key
VECTOR_DB_PATH=./data/vector_store
UPLOAD_FOLDER=./data/syllabus
MAX_CONTENT_LENGTH=16777216
JWT_SECRET_KEY=your-jwt-secret
```

### Frontend (.env)
```
VITE_API_BASE_URL=http://localhost:5000/api
VITE_APP_NAME=GenAI Learning Assistant
```

## API Endpoints

### Authentication
- POST `/api/auth/register` - User registration
- POST `/api/auth/login` - User login
- POST `/api/auth/refresh` - Refresh JWT token
- GET `/api/auth/profile` - Get user profile

### AI Tutor
- POST `/api/tutor/ask` - Ask a question
- GET `/api/tutor/history` - Get chat history
- DELETE `/api/tutor/history/:id` - Delete chat

### Notes
- POST `/api/notes/generate` - Generate notes from PDF
- GET `/api/notes/list` - Get user's notes
- GET `/api/notes/:id` - Get specific note

### MCQ
- POST `/api/mcq/generate` - Generate MCQs
- POST `/api/mcq/submit` - Submit answers
- GET `/api/mcq/history` - Get practice history

### Syllabus
- POST `/api/syllabus/upload` - Upload syllabus PDF
- GET `/api/syllabus/list` - List available syllabi
- GET `/api/syllabus/:id` - Get syllabus details

### Progress
- GET `/api/progress/dashboard` - Get progress dashboard
- GET `/api/progress/recommendations` - Get study recommendations

## Design System

### Color Palette
```css
:root {
  /* Primary Colors */
  --primary-500: #6366f1;
  --primary-600: #4f46e5;
  --primary-700: #4338ca;
  
  /* Accent Colors */
  --accent-500: #ec4899;
  --accent-600: #db2777;
  
  /* Success/Info/Warning */
  --success-500: #10b981;
  --info-500: #3b82f6;
  --warning-500: #f59e0b;
  
  /* Neutral Colors */
  --gray-50: #f9fafb;
  --gray-100: #f3f4f6;
  --gray-800: #1f2937;
  --gray-900: #111827;
  
  /* Gradients */
  --gradient-primary: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  --gradient-accent: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}
```

### Typography
- **Headings**: Inter (Google Fonts)
- **Body**: Inter
- **Code**: Fira Code

## Success Metrics

1. **Accuracy**: >85% relevance in AI responses
2. **Performance**: <2s response time for queries
3. **User Engagement**: >70% weekly active users
4. **Learning Improvement**: >20% improvement in test scores
5. **Satisfaction**: >4.5/5 user rating

## Next Steps

1. Review and approve this implementation plan
2. Set up development environment
3. Begin Phase 1: Project Setup
4. Obtain Gemini API key from Google AI Studio
5. Gather sample syllabus PDFs for testing

---

**Estimated Timeline**: 9-10 days for MVP
**Team Size**: 1-2 developers
**Budget**: Minimal (using free-tier APIs)
