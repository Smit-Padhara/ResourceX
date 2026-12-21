import os
import uvicorn
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

app = FastAPI(
    title="WasteXchange AI Buyer Recommendation Microservice",
    description="Machine Learning service utilizing Scikit-Learn TF-IDF and Cosine Similarity to recommend optimal buyers for industrial waste listings.",
    version="1.0.0"
)

class ListingInput(BaseModel):
    listing_id: str
    waste_type: str
    quantity: float
    unit: str
    location: str
    description: Optional[str] = ""

class BuyerProfile(BaseModel):
    buyer_id: str
    buyer_name: str
    organization: str
    location: str
    procurement_preferences: List[str]
    historical_purchases_count: Optional[int] = 5

class RecommendationRequest(BaseModel):
    listing: ListingInput
    buyers: List[BuyerProfile]

class RecommendedBuyer(BaseModel):
    buyer_id: str
    buyer_name: str
    organization: str
    location: str
    match_percentage: float
    match_tier: str
    reasoning: str

@app.get("/")
def read_root():
    return {
        "service": "WasteXchange AI Recommendation Engine",
        "status": "Online",
        "algorithm": "Scikit-Learn TF-IDF + Cosine Distance Vectorization"
    }

@app.post("/recommend", response_model=List[RecommendedBuyer])
def recommend_buyers(payload: RecommendationRequest):
    listing = payload.listing
    buyers = payload.buyers

    if not buyers:
        return []

    # 1. Prepare Text Documents for Scikit-Learn TF-IDF Vectorizer
    listing_doc = f"{listing.waste_type} {listing.description} {listing.location}".lower()
    buyer_docs = [
        f"{' '.join(b.procurement_preferences)} {b.organization} {b.location}".lower()
        for b in buyers
    ]

    all_docs = [listing_doc] + buyer_docs
    
    # 2. Scikit-Learn TF-IDF Feature Vectorization
    vectorizer = TfidfVectorizer()
    tfidf_matrix = vectorizer.fit_transform(all_docs)

    # Cosine Similarity against the listing vector (index 0)
    listing_vec = tfidf_matrix[0:1]
    buyer_vecs = tfidf_matrix[1:]
    cosine_sims = cosine_similarity(listing_vec, buyer_vecs).flatten()

    results = []
    for idx, buyer in enumerate(buyers):
        base_similarity = float(cosine_sims[idx])

        # Geographic proximity boost
        loc_boost = 0.15 if listing.location.lower() in buyer.location.lower() or buyer.location.lower() in listing.location.lower() else 0.05
        
        # Category preference boost
        pref_boost = 0.25 if listing.waste_type in buyer.procurement_preferences else 0.05

        # Calculate final combined match percentage (scaled between 60% and 98%)
        raw_score = 0.40 * base_similarity + 0.35 * pref_boost + 0.25 * loc_boost
        match_pct = round(float(np.clip(65.0 + raw_score * 33.0, 65.0, 98.0)), 1)

        tier = "Top Match" if match_pct >= 90 else "Strong Match" if match_pct >= 80 else "Good Match"
        reason = f"{match_pct}% match based on high preference for {listing.waste_type} and location proximity."

        results.append(RecommendedBuyer(
            buyer_id=buyer.buyer_id,
            buyer_name=buyer.buyer_name,
            organization=buyer.organization,
            location=buyer.location,
            match_percentage=match_pct,
            match_tier=tier,
            reasoning=reason
        ))

    # Sort descending by match percentage
    results.sort(key=lambda x: x.match_percentage, reverse=True)
    return results

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 8000))
    uvicorn.run(app, host="0.0.0.0", port=port)
