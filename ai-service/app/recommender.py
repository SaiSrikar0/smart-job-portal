import numpy as np
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.feature_extraction.text import TfidfVectorizer

# Global transformer model reference
model = None

try:
    from sentence_transformers import SentenceTransformer
    print("Loading SentenceTransformer model 'all-MiniLM-L6-v2'...")
    model = SentenceTransformer('all-MiniLM-L6-v2')
    print("SentenceTransformer loaded successfully.")
except Exception as e:
    print(f"SentenceTransformer not loaded: {e}. Fallback to TF-IDF matching is configured.")
    model = None

def get_similarity_scores(candidate_text: str, job_texts: list) -> list:
    """
    Computes cosine similarity between candidate text and a list of job description texts.
    Returns list of similarity percentages (0 to 100).
    """
    if not job_texts:
        return []

    # Try SentenceTransformers first
    if model is not None:
        try:
            candidate_emb = model.encode([candidate_text])
            job_embs = model.encode(job_texts)
            
            # Compute cosine similarity (shape: 1 x N)
            scores = cosine_similarity(candidate_emb, job_embs)[0]
            # Convert decimal score (e.g. 0.85) to percentage (85.0), bounded [0, 100]
            return [max(0.0, min(100.0, float(score * 100))) for score in scores]
        except Exception as err:
            print(f"SentenceTransformer embed error: {err}. Falling back to TF-IDF.")

    # Fallback to TF-IDF
    try:
        vectorizer = TfidfVectorizer(stop_words='english')
        corpus = [candidate_text] + job_texts
        tfidf_matrix = vectorizer.fit_transform(corpus)
        
        # Candidate is index 0, jobs are 1 to N
        candidate_vector = tfidf_matrix[0:1]
        job_vectors = tfidf_matrix[1:]
        
        scores = cosine_similarity(candidate_vector, job_vectors)[0]
        # Multiply by 100, and boost it slightly since TF-IDF similarity ranges tend to be lower
        return [max(0.0, min(100.0, float(score * 100 * 1.2))) for score in scores]
    except Exception as tfidf_err:
        print(f"TF-IDF vectorizer error: {tfidf_err}")
        # Return a neutral match score
        return [50.0 for _ in job_texts]
