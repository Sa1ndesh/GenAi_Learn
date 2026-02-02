"""
GenAI Service using Google Gemini
"""
import os
import google.generativeai as genai
from typing import List, Dict, Optional

class GenAIService:
    """Service for interacting with Google Gemini API"""
    
    def __init__(self):
        """Initialize Gemini API"""
        api_key = os.getenv('GEMINI_API_KEY')
        if not api_key:
            raise ValueError("GEMINI_API_KEY not found in environment variables")
        
        genai.configure(api_key=api_key)
        self.model = genai.GenerativeModel('gemini-flash-latest')
    
    def generate_response(
        self,
        question: str,
        context: Optional[str] = None,
        system_prompt: Optional[str] = None
    ) -> str:
        """Generate response using Gemini"""
        try:
            prompt_parts = []
            
            if system_prompt:
                prompt_parts.append(system_prompt)
            
            if context:
                prompt_parts.append(f"\nContext from syllabus:\n{context}\n")
            
            prompt_parts.append(f"\nQuestion: {question}\n\nAnswer:")
            
            full_prompt = "\n".join(prompt_parts)
            response = self.model.generate_content(full_prompt)
            
            # More robust response extraction
            try:
                if response.candidates:
                    candidate = response.candidates[0]
                    # Check if the response was blocked
                    if candidate.finish_reason != 1: # 1 means STOP (success)
                        return f"Error: AI generation failed with reason code {candidate.finish_reason}. It might have been blocked by safety filters."
                    
                    if candidate.content.parts:
                        return candidate.content.parts[0].text
                
                return response.text
            except (AttributeError, ValueError, IndexError):
                # Fallback for older versions or unexpected structures
                return response.text
            
        except Exception as e:
            raise Exception(f"Gemini API Error: {str(e)}")
    
    def generate_exam_focused_response(
        self,
        question: str,
        context: str,
        branch: str,
        semester: int
    ) -> str:
        """Generate exam-focused response"""
        system_prompt = f"""You are an expert engineering tutor helping a {semester} semester {branch} student.

Your task is to provide clear, exam-focused explanations that:
1. Directly answer the question
2. Use examples from the syllabus context provided
3. Highlight key concepts important for exams
4. Are easy to understand for students
5. Include relevant formulas, diagrams descriptions, or code examples if applicable
6. Focus on practical understanding, not just theory

Keep your answer concise but comprehensive, suitable for exam preparation."""
        
        return self.generate_response(question, context, system_prompt)


    def generate_detailed_notes(
        self,
        topic: str,
        context: str,
        branch: str
    ) -> str:
        """Generate comprehensive detailed notes"""
        system_prompt = f"""You are an expert academic content creator for {branch} engineering students.
Create detailed, well-structured study notes for the topic '{topic}'.
Use the provided syllabus context to ensure alignment with the curriculum.

The notes should include:
1. Introduction & Definitions
2. Key Concepts & Principles
3. Detailed Explanations (with step-by-step logic)
4. Mathematical Formulas & Derivations (if applicable)
5. Diagrams/Circuit descriptions (describe them clearly)
6. Real-world Applications
7. Solved Example (if applicable)
8. Summary Points

Format using Markdown (headings, bullet points, bold text)."""
        
        return self.generate_response(
            question=f"Create detailed notes for: {topic}",
            context=context,
            system_prompt=system_prompt
        )

    def generate_summary_notes(
        self,
        topic: str,
        context: str
    ) -> str:
        """Generate concise summary notes for revision"""
        system_prompt = """You are an exam prep expert. Create a concise summary sheet for the given topic.
Focus ONLY on high-yield information needed for last-minute revision.

Include:
- Quick definitions
- Key formulas/equations
- Important laws/theorems
- Critical bullet points
- Common pitfalls/mistakes to avoid

Keep it brief and punchy. Use Markdown."""
        
        return self.generate_response(
            question=f"Create a summary for: {topic}",
            context=context,
            system_prompt=system_prompt
        )

    def generate_flashcards(
        self,
        topic: str,
        context: str,
        count: int = 10
    ) -> str:
        """Generate Q&A flashcards"""
        system_prompt = f"""Create {count} high-quality flashcards for the topic '{topic}'.
Each flashcard should test a specific concept, definition, formula, or application.

Format PRECISELY as a valid JSON array of objects. Do not include markdown code blocks, introductory text, or concluding remarks.
[
  {{
    "front": "Question or Concept",
    "back": "Answer or Explanation"
  }}
]"""
        
        return self.generate_response(
            question=f"Generate {count} flashcards for: {topic}",
            context=context,
            system_prompt=system_prompt
        )

    def generate_mcqs(
        self,
        topic: str,
        context: str,
        difficulty: str = "medium",
        count: int = 5
    ) -> str:
        """Generate MCQ questions"""
        difficulty_desc = {
            "easy": "basic understanding and recall",
            "medium": "application and analysis",
            "hard": "evaluation and synthesis with tricky options"
        }
        
        system_prompt = f"""You are an expert exam setter. Create {count} multiple-choice questions for the topic '{topic}'.
Difficulty level: {difficulty.upper()} - Focus on {difficulty_desc.get(difficulty, 'application')}.

Use the provided context to create syllabus-aligned questions.

Return ONLY a JSON array with this structure. Do NOT include markdown code blocks, introductory text, or concluding remarks.
[
  {{
    "question": "Question text here",
    "options": {{
      "A": "Option A text",
      "B": "Option B text", 
      "C": "Option C text",
      "D": "Option D text"
    }},
    "correct": "A",
    "explanation": "Why this is correct"
  }}
]"""
        
        return self.generate_response(
            question=f"Generate {count} {difficulty} MCQs for: {topic}",
            context=context,
            system_prompt=system_prompt
        )

# Singleton instance
genai_service = GenAIService()

