"""
RAG Service using ChromaDB
"""
import os
import chromadb
from chromadb.config import Settings
from sentence_transformers import SentenceTransformer
from typing import List, Dict, Optional
import PyPDF2
import pdfplumber

class RAGService:
    """Service for RAG implementation with ChromaDB"""
    
    def __init__(self):
        """Initialize RAG service"""
        self.vector_db_path = os.getenv('VECTOR_DB_PATH', './data/vector_store')
        
        # Initialize ChromaDB client
        self.client = chromadb.PersistentClient(
            path=self.vector_db_path,
            settings=Settings(anonymized_telemetry=False)
        )
        
        # Initialize embedding model
        self.embedding_model = SentenceTransformer('all-MiniLM-L6-v2')
        
        # Get or create collection
        self.collection = self.client.get_or_create_collection(
            name="syllabus_documents",
            metadata={"description": "Engineering syllabus documents"}
        )
    
    def get_context_for_query(
        self,
        query: str,
        university: Optional[str] = None,
        branch: Optional[str] = None,
        semester: Optional[int] = None,
        subject: Optional[str] = None,
        top_k: int = 3
    ) -> str:
        """Get formatted context for a query"""
        try:
            # Generate query embedding
            query_embedding = self.embedding_model.encode(query).tolist()
            
            # Build filter
            # Build filter
            conditions = []
            if university:
                conditions.append({'university': university})
            if branch:
                conditions.append({'branch': branch})
            if semester:
                conditions.append({'semester': semester})
            if subject:
                conditions.append({'subject': subject})
            
            where_filter = None
            if len(conditions) == 1:
                where_filter = conditions[0]
            elif len(conditions) > 1:
                where_filter = {"$and": conditions}
            
            # Search
            results = self.collection.query(
                query_embeddings=[query_embedding],
                n_results=top_k,
                where=where_filter if where_filter else None
            )
            
            # Format results
            if not results['documents'] or not results['documents'][0]:
                return "No relevant context found in the syllabus. I'll answer based on general knowledge."
            
            context_parts = []
            for idx, doc in enumerate(results['documents'][0], 1):
                context_parts.append(f"[Context {idx}]\n{doc}\n")
            
            return "\n".join(context_parts)
            
        except Exception as e:
            print(f"RAG search error: {str(e)}")
            return "Unable to retrieve context. I'll answer based on general knowledge."


# Singleton instance
rag_service = RAGService()
