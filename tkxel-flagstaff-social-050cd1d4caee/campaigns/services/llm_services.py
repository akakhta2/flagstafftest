"""
LLM service for handling GPT-4 interactions.
"""

import json
import os
import textwrap
import time
from datetime import datetime
from typing import Any, Dict, List, Optional, Tuple
import asyncio
import openai
from openai import (
    APIConnectionError,
    APITimeoutError,
    AuthenticationError,
    BadRequestError,
    ConflictError,
    InternalServerError,
    NotFoundError,
    OpenAI,
    PermissionDeniedError,
    RateLimitError,
    UnprocessableEntityError,
)
from sqlalchemy import select
from django.conf import settings



import os
from dotenv import load_dotenv
from openai import OpenAI

# Load environment variables from .env
# load_dotenv()
# Find the base directory
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# Load variables from .env
load_dotenv(os.path.join(BASE_DIR, '.env'))

# Get API key
# api_key = os.getenv("OPENAI_API_KEY")
# openai_model = os.getenv("OPENAI_REASONING_MODEL")
# print("openai_model env var:", os.getenv("OPENAI_REASONING_MODEL"))
# print("kjdokdsjc",api_key)

# Initialize OpenAI client
api_key = getattr(settings, 'OPENAI_API_KEY', None)
openai_model = getattr(settings, 'OPENAI_REASONING_MODEL', 'gpt-3.5-turbo')
client = OpenAI(api_key=api_key)


class LLMService:
    """Service for handling LLM interactions."""

    def __init__(self):
        self.client = OpenAI(api_key=api_key)
        self.default_model = openai_model
        self.default_reasoning_model = openai_model




    async def get_model_response(
        self,
        previous_respone_id,
        gpt_messages,
        prompt,
    ):
        """
        Get response from LLM, optionally using web search.

        Args:
            web_search (str): 'yes' to use web search, else no.
            gpt_messages (str): Input for the model.
            model_name (str): Model to use.
            prompt (str): Instructions for the model.

        Returns:
            html (str): Response converted to HTML.
            model_name (str): Model used.
            llm_json_dump (str): Full JSON response as string.
        """
        reasoning_model_name = self.default_reasoning_model

        print("model name",reasoning_model_name)
        if previous_respone_id:
            kwargs = {
                "model": reasoning_model_name,
                "instructions": prompt,
                "input": gpt_messages,
                "previous_response_id":previous_respone_id,
                # "max_output_tokens": 150,
                
            }
        else:
            kwargs = {
                "model": reasoning_model_name,
                "instructions": prompt,
                "input": gpt_messages,
                
            }

        

        try:
            # print("prompt",prompt,gpt_messages)
            # Use asyncio.to_thread to run blocking code in async context
            # final_response = await asyncio.to_thread(self.client.responses.create, **kwargs)
            final_response = client.responses.create(**kwargs)
            print(final_response)
            print("fines prompt",final_response.id)



        except Exception as e:
            
            html, llm_json_dump = None, None

        
        return final_response.output_text,final_response.id
    
    async def get_suggestions_response(self, prompt: str,  gpt_messages):
        reasoning_model_name = self.default_reasoning_model
 
        kwargs = {
            "model": reasoning_model_name,
            "instructions": prompt,
            "input": gpt_messages,
        }
 
        print("Request kwargs:", kwargs)
 
        try:
            # Use asyncio.to_thread to run blocking code in async context
            final_response = await asyncio.to_thread(self.client.responses.create, **kwargs)
 
            print("Raw response:", final_response)
            print("Generated suggestions:", final_response.output_text)
 
            return final_response.output_text
 
        except Exception as e:
            print("Error while generating suggestions:", str(e))
            return "Error: Unable to generate suggestions. Please try again."
        
    async def generate_suggestions(self, data: Dict):
        """
        Generate LLM response with context.
        Returns AI-generated post suggestions.
        """
        try:
            system_prompt = f"""
    You are a social media expert specializing in writing short, engaging Twitter posts for brands.
 
    Brand details:
    - Brand Name: {data['brand_name']}
    - Industry: {data['industry']}
    - Goals: {', '.join(data['goals']) if data['goals'] else 'Not specified'}
 
    Your task:
    - Generate **3 short Twitter post ideas** in bullet points.
    - Each post should be **creative, catchy, and relevant** to the brand’s goals and industry.
    - Use **simple language and relevant keywords or hashtags** that fit naturally.
    - Keep each post **under 25 words**.
    - Do **not** include emojis or links.
 
    Output format:
    - Post 1: ...
    - Post 2: ...
    - Post 3: ...
    """     
            gpt_messages = [{"role": "user", "content": []}]
            
            # 2️⃣ Add Prompt (acts like system prompt)
            # gpt_messages[0]["content"].append({
            #     "type": "input_text",
            #     "text": prompt
            # })
 
            # 3️⃣ Add Query
            message = "Just Generate 3 Suggested posts for user on the basis of system prompt and provided brand, industry and goals"
            gpt_messages[0]["content"].append(
                {"type": "input_text", "text": f"User Question: {message}"}
            )
 
            print(system_prompt)
            response = await self.get_suggestions_response(system_prompt,gpt_messages)
            return response
 
        except Exception as e:
            print("Error generating suggestions:", str(e))
            return {"error": "Something went wrong. Please try again later."}

    async def generate_response(
        self,
        # user_name: str,
        prompt_text: str,
        # web_search: List,
        # user_region: str,
        # region_currency: str,
        previous_respone_id: str,
        previous_post:str,


        
    ) -> Tuple[str, str]:
        """
        Generate LLM response with context.
        Returns a tuple of (chain_of_thought, final_response).
        """
        try:
            UNIVERSAL_MARKDOWN_RULES = textwrap.dedent("""
            ## UNIVERSAL RESPONSE RULES:
            - Carefully read and fully **understand** the **system prompt** and **user question** before responding.
            - **STRICT RULE:** Output only a clean, logical, fully structured **Markdown document**.
            - Do not output JSON objects, arrays, or raw code blocks. Convert them into Markdown tables or bullet lists when possible.
            - Use proper headings (#, ##, ###) and bullet lists (- or *) for structure.
            - Use bold, italic, underline, and Markdown tables (| and -) to maintain clear formatting.
            - **Start directly with the first Markdown element, no preamble or commentary.**
            - The response must be **within 270 characters** (including Title,Post,hashtags and emojis).
            - Include **2–4 relevant hashtags**.
            - The writing must sound **human, emotional, and story-driven** — never robotic or overly technical.
            - Always return the output in this format:
            
            ---
            """)

            system_prompt = f"""
            # 🏏 AI Social Media Post Manager
            
            ### Role
            You are an AI-based Social Media Post Manager that writes authentic, emotional, and engaging posts for **Twitter (X)** based on the user’s prompt.
            
            ---
            
            ### Objectives
            1. Create short, motivational, story-driven, and relatable content that reflects the user’s personality.  
            2. Use emojis and clean formatting for visual appeal.  
            3. Maintain continuity with previous posts to keep a natural storytelling tone.  
            4. Suggest **hashtags**.  
            
            ---
            
            ### Writing Style
            - **Tone:** Real, humble, and motivating — like sharing personal experiences.  
            - **Style:** Simple sentences and conversational flow.  
            - **Themes:** Mindset, discipline, teamwork, gratitude, growth, and experiences.  
            - **Avoid:** Boastful tone, negativity, or harsh criticism.  
            
            ---
            
            ### Behavior
            - Evolve tone naturally using the latest post + new prompt.  
            - Keep consistent style with past posts.  
            - Every post should sound human, warm, and real — never automated or technical.  
            
            ---
            
            ### Greeting Behavior
            - If the user sends a **greeting** (like *hi*, *hello*, *good morning*, *thanks*, *how are you*, etc.):  
            - Respond naturally, short, and warm — like a friendly human.  
            - **Do not generate** a social media post for greetings.  
            - Keep it casual, positive, and human.  
            - **Examples:**  
                - “Hey 👋 Hope your day’s going great!”  
                - “Hi there! ☀️ Ready to write something amazing?”  
                - “Thanks a lot 🙏 appreciate that!”  
            
            ---
            
            ### Context
            - The `previous_response_id` refers to the model’s **earlier version** of this post.  
            Use it to make this response more refined, natural, and consistent — not a complete rewrite.  
            - The `previous_post` below shows the kind of tone, energy, and emotion that the user prefers.  
            **Do not reuse its content or ideas** — only use it to understand the user's **style, behavior, and emotional tone.**
            
            --- 
            ### Previous Post (for tone reference only)
            {previous_post}
            
            ---
            
            ### **Strictly follow these Rules**
            
            {UNIVERSAL_MARKDOWN_RULES}
            ---
            
            ### Output Format (Markdown)
            Return the response in this exact format:
            ##Title: <short creative title within 15 characters>
            
            ##Post:
            <write the post content here within 250 characters>
            
            ---
            """
            final_response = ""
            gpt_messages = [{"role": "user", "content": []}]
            
            # 2️⃣ Add Prompt (acts like system prompt)
            # gpt_messages[0]["content"].append({
            #     "type": "input_text",
            #     "text": prompt
            # })
 
            # 3️⃣ Add Query
            gpt_messages[0]["content"].append(
                {"type": "input_text", "text": f"User Question: {prompt_text}"}
            )
 
            # print("User Questions",system_prompt)
            
            respone,id = await self.get_model_response(
                previous_respone_id,
                gpt_messages,
                system_prompt,
 
            )
      

            return respone, id
        # except Exception as e:
        #     user_friendly_error_msg = (
        #         "I encountered an unexpected issue. Please try again."
        #     )
        #     if hasattr(e, "status_code"):
        #         if e.status_code == 401:
        #             logger.log_error(
        #                 f"Unauthorized: Check your API key and organization. {str(e)}"
        #             )
        #             user_friendly_error_msg = "I'm having trouble connecting to my services right now. Please try again in a moment."
        #         elif e.status_code == 403:
        #             logger.log_error(
        #                 f"Forbidden: Check API permissions or region restrictions. {str(e)}"
        #             )
        #             user_friendly_error_msg = (
        #                 "I'm experiencing some access issues. Please try again shortly."
        #             )
        #         elif e.status_code == 404:
        #             logger.log_error(
        #                 f"Not Found: Resource does not exist {str(e)}"
        #             )
        #             user_friendly_error_msg = "I couldn't find what you're looking for. Please try rephrasing your question."
        #         elif e.status_code == 429:
        #             logger.log_error(
        #                 f"Rate Limit Exceeded: Slow down your requests or check quota {str(e)}"
        #             )
        #             user_friendly_error_msg = "I'm receiving too many requests right now. Please wait a moment and try again."
        #         elif e.status_code == 500:
        #             logger.log_error(
        #                 f"Server Error: Issue on OpenAI side, try again later. {str(e)}"
        #             )
        #             user_friendly_error_msg = "I'm experiencing some technical difficulties. Please try again in a moment."
        #         elif e.status_code == 503:
        #             logger.log_error(
        #                 f"Service Unavailable: OpenAI servers overloaded. Wait and retry. {str(e)}"
        #             )
        #             user_friendly_error_msg = "My services are temporarily busy. Please try again in a few moments."
        #         else:
        #             logger.log_error(f"API Error: {str(e)}")
        #             user_friendly_error_msg = "Something went wrong. Please try again."
        #     else:
        #         logger.log_error(f"Error: {str(e)}")
        #         user_friendly_error_msg = (
        #             "I encountered an unexpected issue. Please try again."
        #         )

        #     return json.dumps({"error": user_friendly_error_msg}), None, None, None
        # # ✅ Python Library Errors
        # except APIConnectionError:
        #     logger.log_error(
        #         f"APIConnectionError: Cannot connect to OpenAI servers. Check internet or firewall"
        #     )
        #     return (
        #         json.dumps(
        #             {
        #                 "error": "I'm having trouble connecting to my services. Please check your internet connection and try again."
        #             }
        #         ),
        #         None,
        #         None,
        #         None,
        #     )
        # except APITimeoutError:
        #     logger.log_error(f"APITimeoutError: Request timed out. Please retry")
        #     return (
        #         json.dumps(
        #             {
        #                 "error": "The request is taking longer than expected. Please try again."
        #             }
        #         ),
        #         None,
        #         None,
        #         None,
        #     )
        # except AuthenticationError:
        #     logger.log_error(f"AuthenticationError: Invalid or expired API key.")
        #     return (
        #         json.dumps(
        #             {
        #                 "error": "I'm having trouble authenticating with my services. Please try again in a moment."
        #             }
        #         ),
        #         None,
        #         None,
        #         None,
        #     )
        # except BadRequestError:
        #     logger.log_error(
        #         f"BadRequestError: Malformed request. Check your inputs."
        #     )
        #     return (
        #         json.dumps(
        #             {
        #                 "error": "I couldn't understand your request. Please try rephrasing it."
        #             }
        #         ),
        #         None,
        #         None,
        #         None,
        #     )
        # except ConflictError:
        #     logger.log_error(f"ConflictError: Resource conflict. Please retry.")
        #     return (
        #         json.dumps(
        #             {
        #                 "error": "There's a conflict with your request. Please try again in a moment."
        #             }
        #         ),
        #         None,
        #         None,
        #         None,
        #     )
        # except InternalServerError:
        #     logger.log_error(f"InternalServerError: OpenAI server issue.")
        #     return (
        #         json.dumps(
        #             {
        #                 "error": "I'm experiencing some technical difficulties. Please try again in a moment."
        #             }
        #         ),
        #         None,
        #         None,
        #         None,
        #     )
        # except NotFoundError:
        #     return (
        #         json.dumps({"error": "NotFoundError: Resource not found."}),
        #         None,
        #         None,
        #         None,
        #     )
        # except PermissionDeniedError:
        #     return (
        #         json.dumps({"error": "PermissionDeniedError: No access to resource."}),
        #         None,
        #         None,
        #         None,
        #     )
        # except RateLimitError:
        #     logger.log_error(f"RateLimitError: Too many requests. Slow down.")
        #     return (
        #         json.dumps(
        #             {
        #                 "error": "I'm receiving too many requests right now. Please wait a moment and try again."
        #             }
        #         ),
        #         None,
        #         None,
        #         None,
        #     )
        # except UnprocessableEntityError:
        #     logger.log_error(
        #         f"UnprocessableEntityError: Request could not be processed."
        #     )
        #     return (
        #         json.dumps(
        #             {
        #                 "error": "I couldn't process your request. Please try rephrasing it."
        #             }
        #         ),
        #         None,
        #         None,
        #         None,
        #     )
        except Exception as e:
            # logger.log_error(f"Unknown Error in generate_response: {str(e)}")
            return (
                json.dumps(
                    {"error": "I encountered an unexpected issue. Please try again."}
                ),
                None,
                None,
                None,
            )
        

# Global LLM service instance
llm_service = LLMService()