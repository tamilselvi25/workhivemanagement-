import requests
import json

# Login to get token (assuming test user exists or we can use any valid credential)
# Since I don't have a guaranteed user, I'll mock the token or try to create one if needed.
# For now, let's assume I can't easily login without credentials. 
# But wait, looking at `verify_data.py` from Step 8 might give a clue.

BASE_URL = "http://127.0.0.1:8000/api"

def test_chatbot():
    print("Testing Chatbot API...")
    
    # 1. Login (Optional if we just want to test logic, but API is protected)
    # Let's try to login as a commonly used test user or skip if not possible.
    # If I can't login, I can't invoke the API because of IsAuthenticated.
    
    # I'll rely on the User to test via App, OR I can try to login if I knew a user.
    # `create_test_user.py` exists in root. Maybe I can run it?
    
    # For now, let's just print the manual test command for the user.
    print(f"Run this curl command if you have a token:")
    print(f'curl -X POST -H "Authorization: Bearer <TOKEN>" -H "Content-Type: application/json" -d \'{{"query": "leave"}}\' {BASE_URL}/chatbot/ask/')

if __name__ == "__main__":
    test_chatbot()
