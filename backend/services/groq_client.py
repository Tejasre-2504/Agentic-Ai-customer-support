import config

def get_groq_client():
    from groq import Groq

    api_key = config.get_groq_api_key()
    if not api_key:
        raise ValueError("GROQ_API_KEY is not set")
    return Groq(api_key=api_key)
