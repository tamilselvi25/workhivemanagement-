import re

class SimpleRAG:
    """
    A simple RAG system that uses keyword matching from a predefined knowledge base.
    This mimics the behavior of a Retrieval-Augmented Generation system.
    """
    
    def __init__(self):
        # This knowledge base can be expanded or replaced with a Vector DB retrieval later
        self.knowledge_base = {
            "leave": "You can apply for leave by going to the Dashboard and clicking on the 'Leave Request' icon (Calendar). Fill in the dates and reason, then submit.",
            "vacation": "To request vacation time, use the Leave Request feature on the dashboard.",
            "sick": "For sick leave, please submit a Leave Request through the dashboard. Ensure you inform your manager if it's urgent.",
            "task": "You can view your assigned tasks in the 'My Tasks' section. Click on 'Update Task' to submit your daily report.",
            "project": "Project details can be found in the 'Projects' tab. You can see your assigned projects and their status there.",
            "salary": "For salary inquiries, please contact the HR department directly or check your payslip sent via email.",
            "profile": "You can update your profile details by going to 'More' -> 'Edit Profile'.",
            "password": "To change your password, please contact the IT support or use the 'Forgot Password' link on the login screen.",
            "contact": "You can contact support via the 'Support Request' feature in the 'More' menu.",
            "hello": "Hello! I am the WorkHive assistant. How can I help you today?",
            "hi": "Hi there! How can I assist you with WorkHive?",
            "who are you": "I am the WorkHive AI assistant, here to help you with your daily work related queries.",
            "bye": "Goodbye! Have a productive day!",
            "thanks": "You're welcome! Let me know if you need anything else.",
        }

    def search(self, query):
        """
        Simple keyword search implementation.
        """
        query = query.lower()
        
        # 1. Exact match or basic keyword check
        for key, answer in self.knowledge_base.items():
            if key in query:
                return answer
                
        # 2. Default fallback response
        return "I'm sorry, I didn't quite understand that. You can ask me about 'leaves', 'tasks', 'projects', or 'profile'."

    def generate_response(self, query):
        """
        In a real RAG, this would call an LLM with the retrieved context.
        Here we just return the best match.
        """
        # Retrieval step
        context = self.search(query)
        
        # Generation step (Mock)
        return context
