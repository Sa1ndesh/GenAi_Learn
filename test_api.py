"""
API Test Script for GenAI Learning Assistant
Tests all major endpoints to verify functionality
"""
import requests
import json

BASE_URL = "http://localhost:5000/api"

def test_api():
    print("=" * 60)
    print("🧪 GenAI Learning Assistant API Test Suite")
    print("=" * 60)
    
    # Test 1: Register
    print("\n📝 Test 1: User Registration")
    try:
        response = requests.post(f"{BASE_URL}/auth/register", json={
            "email": "apitest@test.com",
            "password": "test123",
            "name": "API Test User",
            "university": "VTU",
            "branch": "Computer Science",
            "semester": 5
        })
        if response.status_code == 201:
            print("   ✅ Registration successful!")
            data = response.json()
            token = data.get('access_token')
            print(f"   Token: {token[:30]}...")
        elif response.status_code == 400 and "already registered" in response.text:
            print("   ⚠️  User already exists, using login instead")
            # Login instead
            response = requests.post(f"{BASE_URL}/auth/login", json={
                "email": "apitest@test.com",
                "password": "test123"
            })
            data = response.json()
            token = data.get('access_token')
            print(f"   Token: {token[:30]}...")
        else:
            print(f"   ❌ Failed: {response.status_code} - {response.text}")
            return
    except Exception as e:
        print(f"   ❌ Error: {e}")
        return
    
    headers = {"Authorization": f"Bearer {token}"}
    
    # Test 2: Get Profile
    print("\n👤 Test 2: Get User Profile")
    try:
        response = requests.get(f"{BASE_URL}/auth/profile", headers=headers)
        if response.status_code == 200:
            user = response.json().get('user', {})
            print(f"   ✅ Profile loaded: {user.get('name')} ({user.get('email')})")
        else:
            print(f"   ❌ Failed: {response.status_code} - {response.text}")
    except Exception as e:
        print(f"   ❌ Error: {e}")
    
    # Test 3: AI Tutor
    print("\n🤖 Test 3: AI Tutor (Ask Question)")
    try:
        response = requests.post(f"{BASE_URL}/tutor/ask", headers=headers, json={
            "question": "What is a binary search tree? Keep it brief.",
            "mode": "standard",
            "language": "en"
        })
        if response.status_code == 200:
            answer = response.json().get('answer', '')
            print(f"   ✅ AI Response: {answer[:100]}...")
        else:
            print(f"   ❌ Failed: {response.status_code} - {response.text}")
    except Exception as e:
        print(f"   ❌ Error: {e}")
    
    # Test 4: Progress Dashboard
    print("\n📊 Test 4: Progress Dashboard")
    try:
        response = requests.get(f"{BASE_URL}/progress/dashboard", headers=headers)
        if response.status_code == 200:
            data = response.json()
            stats = data.get('statistics', {})
            print(f"   ✅ Dashboard loaded: {stats.get('total_questions')} questions, {stats.get('streak_days')} day streak")
        else:
            print(f"   ❌ Failed: {response.status_code} - {response.text}")
    except Exception as e:
        print(f"   ❌ Error: {e}")
    
    # Test 5: MCQ Generation
    print("\n🎯 Test 5: MCQ Generation")
    try:
        response = requests.post(f"{BASE_URL}/mcq/generate", headers=headers, json={
            "topic": "Binary Search Trees",
            "difficulty": "easy",
            "count": 2
        })
        if response.status_code == 200:
            data = response.json()
            questions = data.get('questions', [])
            print(f"   ✅ Generated {len(questions)} MCQs")
            if questions:
                print(f"   Sample: {questions[0].get('question', '')[:50]}...")
        else:
            print(f"   ❌ Failed: {response.status_code} - {response.text}")
    except Exception as e:
        print(f"   ❌ Error: {e}")
    
    # Test 6: Notes Generation
    print("\n📝 Test 6: Notes Generation")
    try:
        response = requests.post(f"{BASE_URL}/notes/generate", headers=headers, json={
            "topic": "Quick Sort Algorithm",
            "type": "summary"
        })
        if response.status_code == 200:
            data = response.json()
            notes = data.get('notes', '')
            print(f"   ✅ Notes generated: {len(notes)} characters")
            print(f"   Preview: {notes[:100]}...")
        else:
            print(f"   ❌ Failed: {response.status_code} - {response.text}")
    except Exception as e:
        print(f"   ❌ Error: {e}")
    
    # Test 7: Syllabus List
    print("\n📚 Test 7: Syllabus List")
    try:
        response = requests.get(f"{BASE_URL}/syllabus/list", headers=headers)
        if response.status_code == 200:
            data = response.json()
            docs = data.get('documents', [])
            print(f"   ✅ Found {len(docs)} syllabus documents")
        else:
            print(f"   ❌ Failed: {response.status_code} - {response.text}")
    except Exception as e:
        print(f"   ❌ Error: {e}")
    
    # Test 8: Recommendations
    print("\n💡 Test 8: Study Recommendations")
    try:
        response = requests.get(f"{BASE_URL}/progress/recommendations", headers=headers)
        if response.status_code == 200:
            data = response.json()
            recs = data.get('recommendations', [])
            print(f"   ✅ Got {len(recs)} recommendations")
            if recs:
                print(f"   Sample: {recs[0].get('title', '')} - {recs[0].get('description', '')[:30]}...")
        else:
            print(f"   ❌ Failed: {response.status_code} - {response.text}")
    except Exception as e:
        print(f"   ❌ Error: {e}")
    
    print("\n" + "=" * 60)
    print("✅ API Test Suite Complete!")
    print("=" * 60)

if __name__ == "__main__":
    test_api()
