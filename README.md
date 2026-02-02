# 🎓 GenAI-Powered Personalized Learning Assistant

An intelligent AI-powered learning companion for engineering students, featuring RAG-based syllabus-aware responses, multiple learning modes, voice input/output, and multilingual support.

![Status](https://img.shields.io/badge/Status-Fully%20Functional-brightgreen)
![Version](https://img.shields.io/badge/Version-2.0-blue)

## 🎉 All Features Implemented!

Your GenAI-powered learning assistant is now complete with ALL features from the project requirements!

## ✅ Feature Checklist

### Core AI Features
- ✅ **AI Study Copilot** with 4 learning modes
- ✅ **RAG-based Responses** using ChromaDB
- ✅ **Google Gemini Integration** for AI generation
- ✅ **Context-aware answers** from uploaded syllabi

### Learning Modes
- ✅ **Standard Mode** - Balanced explanations
- ✅ **ELI5 Mode** - Explain Like I'm 5 (simple analogies)
- ✅ **Exam Mode** - Exam-focused with key points
- ✅ **Deep Dive** - Comprehensive technical analysis

### Voice Features 🎤
- ✅ **Speech-to-Text** - Speak your questions
- ✅ **Text-to-Speech** - Listen to AI responses
- ✅ **Auto-Speak Toggle** - Automatic voice output
- ✅ **Works in all languages** - Hindi, Kannada, Marathi, English

### Multilingual Support 🌐
- ✅ **English** 🇬🇧
- ✅ **Hindi** (हिंदी) 🇮🇳
- ✅ **Kannada** (ಕನ್ನಡ) 🇮🇳
- ✅ **Marathi** (मराठी) 🇮🇳

### Study Tools
- ✅ **Notes Generator**
  - Detailed study notes
  - Quick summaries
  - Interactive flashcards
- ✅ **MCQ Practice**
  - Easy/Medium/Hard difficulty
  - Instant scoring
  - Detailed explanations
- ✅ **Syllabus Upload**
  - Drag & drop PDF upload
  - Automatic text extraction
  - Vector indexing for RAG

### Analytics & Progress
- ✅ **Progress Dashboard**
- ✅ **Weekly activity charts**
- ✅ **Subject progress tracking**
- ✅ **Study streak tracking**
- ✅ **Personalized recommendations**

### Technical Features
- ✅ JWT Authentication
- ✅ RESTful API
- ✅ Responsive Design
- ✅ Glassmorphism UI

## 🚀 Quick Start

### Prerequisites
- Python 3.10+
- Node.js 18+
- Google Gemini API Key

### Step 1: Get Gemini API Key
1. Visit https://makersuite.google.com/app/apikey
2. Create a new API key
3. Open `backend/.env`
4. Replace `your-gemini-api-key-here` with your actual API key

### Step 2: Start Backend
```bash
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1  # Windows
# source venv/bin/activate   # Linux/Mac
pip install -r requirements.txt
python run.py
```
Backend runs on: **http://localhost:5000**

### Step 3: Start Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend runs on: **http://localhost:5173** or **http://localhost:5174**

## 🎨 Features Showcase

### 1. AI Study Copilot with Voice & Multilingual Support
- **4 Learning Modes** for personalized explanations
- **Voice Input** - Click the 🎤 button to speak
- **Voice Output** - Click "🔊 Listen" on any response
- **Language Selector** - Switch between English/Hindi/Kannada/Marathi
- Markdown-rendered responses

### 2. Notes Generator
- **Detailed Notes** - Comprehensive study material with diagrams
- **Summary** - Quick revision bullet points
- **Flashcards** - Interactive Q&A cards for memorization

### 3. MCQ Practice
- AI-generated questions from any topic
- Three difficulty levels: Easy 🟢, Medium 🟡, Hard 🔴
- Interactive quiz with progress tracking
- Detailed explanations for each answer
- Instant scoring with grades

### 4. Syllabus Management
- Drag & drop PDF upload
- Automatic text extraction & chunking
- Vector embeddings for semantic search
- Your content = Your personalized AI tutor!

### 5. Progress Analytics
- Weekly activity visualization
- Subject-wise progress bars
- Study streak tracking
- Personalized recommendations

## 🎤 Voice Features Usage

### Speech-to-Text (Input)
1. Click the 🎤 microphone button in the chat input
2. Speak your question clearly
3. The text will appear in the input field
4. Press Enter or click Send

### Text-to-Speech (Output)
1. After AI responds, click "🔊 Listen" below the response
2. The response will be read aloud
3. Click "⏹️ Stop" to stop playback

### Auto-Speak Mode
1. Toggle the 🔊/🔇 button in the header
2. When enabled, all AI responses will be spoken automatically

## 🌐 Multilingual Usage

1. Click the language button (shows current language flag)
2. Select: English, Hindi, Kannada, or Marathi
3. Ask questions in your selected language
4. AI will respond in that language
5. Voice input/output works in all languages

## 📊 Tech Stack

**Backend:**
- Flask 3.1
- SQLAlchemy 2.0
- Google Gemini API
- ChromaDB (vector database)
- Sentence Transformers
- PyPDF2 & pdfplumber

**Frontend:**
- React 19
- Vite 7
- React Router 7
- React Markdown
- Web Speech API (voice)
- Vanilla CSS

## 🎨 Design Highlights

- **Color Scheme**: Purple-pink gradient theme
- **Effects**: Glassmorphism, blur effects
- **Animations**: Smooth transitions, pulse effects
- **Typography**: Inter font family
- **Responsive**: Mobile-friendly design
- **Dark Mode**: Beautiful dark theme

## 📝 API Endpoints

### Authentication
```
POST /api/auth/register - Register new user
POST /api/auth/login    - Login user
GET  /api/auth/profile  - Get user profile
PUT  /api/auth/profile  - Update profile
```

### AI Tutor
```
POST /api/tutor/ask     - Ask a question
GET  /api/tutor/history - Get chat history
```

### Notes
```
POST /api/notes/generate - Generate notes
GET  /api/notes/history  - Get saved notes
```

### MCQ
```
POST /api/mcq/generate - Generate MCQs
POST /api/mcq/submit   - Submit answers
```

### Syllabus
```
POST   /api/syllabus/upload           - Upload PDF
GET    /api/syllabus/list             - List documents
DELETE /api/syllabus/delete/:filename - Delete document
```

### Progress
```
GET /api/progress/dashboard       - Get dashboard data
GET /api/progress/recommendations - Get recommendations
```

## 🔧 Configuration

### Environment Variables (backend/.env)
```env
FLASK_APP=run.py
FLASK_ENV=development
SECRET_KEY=your-secret-key
GEMINI_API_KEY=your-gemini-api-key
DATABASE_URL=sqlite:///learning_assistant.db
```

## 🧪 Testing

Run the API test suite:
```bash
python test_api.py
```

## 📱 Browser Compatibility

- ✅ Chrome (recommended for voice)
- ✅ Edge
- ✅ Firefox
- ⚠️ Safari (limited voice support)

## 🐛 Troubleshooting

### Backend Issues
- **Port 5000 in use**: Change PORT in `.env`
- **Database errors**: Delete `learning_assistant.db` and restart
- **Gemini API errors**: Verify your API key

### Frontend Issues
- **Can't connect to backend**: Ensure backend is running
- **Voice not working**: Use Chrome, allow microphone permission
- **Blank page**: Check browser console for errors

### Voice Features Issues
- **Microphone not detected**: Check browser permissions
- **Speech recognition fails**: Use a quiet environment
- **Voice output silent**: Check system volume

## 🤝 Contributing

This is an academic project. Contributions welcome!

## 📄 License

MIT License - Free to use for educational purposes

## 🙏 Acknowledgments

- Google Gemini for AI capabilities
- ChromaDB for vector storage
- Web Speech API for voice features
- React & Flask communities

---

**Built with ❤️ for engineering students**

🚀 Transform your learning with AI! 🎓
