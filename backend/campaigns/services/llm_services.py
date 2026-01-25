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
                # "previous_response_id":previous_respone_id,
                "temperature" : 0.5,
                # "max_output_tokens": 150,
                
            }
        else:
            kwargs = {
                "model": reasoning_model_name,
                "instructions": prompt,
                "input": gpt_messages,
                "temperature" : 0.5,
                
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
            "temperature": 0.03,
        }
 
        # print("Request kwargs:", kwargs)
 
        try:
            # Use asyncio.to_thread to run blocking code in async context
            final_response = await asyncio.to_thread(self.client.responses.create, **kwargs)
 
            # print("Raw response:", final_response)
            # print("Generated suggestions:", final_response.output_text)
 
            return final_response.output_text
 
        except Exception as e:
            print("Error while generating suggestions:", str(e))
            return "Error: Unable to generate suggestions. Please try again."
        
    async def get_campaigns_response(self, prompt: str,  gpt_messages):
        reasoning_model_name = self.default_reasoning_model
 
        kwargs = {
            "model": reasoning_model_name,
            "instructions": prompt,
            "input": gpt_messages,
            "temperature": 0.03,
        }
 
        # print("Request kwargs:", kwargs)
 
        try:
            # Use asyncio.to_thread to run blocking code in async context
            final_response = await asyncio.to_thread(self.client.responses.create, **kwargs)
 
            # print("Raw response:", final_response)
            # print("Generated suggestions:", final_response.output_text)
 
            return final_response.output_text,final_response.id
 
        except Exception as e:
            print("Error while generating suggestions:", str(e))
            return "Error: Unable to generate suggestions. Please try again."
        
    async def generate_suggestions(self, data: Dict,tweets_data:Dict):
        """
        Generate LLM response with context.
        Returns AI-generated post suggestions.
        """
        try:
 
            # make it into readable text for system prompt
            latest_two = tweets_data[:2]
            tweet_data_text = ""

            for i, t in enumerate(latest_two, 1):
                tweet_data_text += f"Tweet post {i}:\n"
                tweet_data_text += f"Text: {t['tweet_text']}\n"
                tweet_data_text += (
                    f"Likes: {t['like_count']}, "
                    f"Retweets: {t['retweet_count']}, "
                    f"Quotes: {t['quote_count']}\n\n"
                )
            # {tweet_data_text}
            # print(";xjcodjxcpokspoxkc",tweet_data_text)
            # tweet1_text = "We are growing our retail and e-commerce brand and want more people to feel close to us. Our goal is simple: build real awareness and boost sales with honest value every day. Your support means everything to us and helps us move forward. #Retail #Ecommerce #Brand #ShopNow#DealNow"
            # tweet1_likes = 1000  
            # tweet1_retweets = 280 
            # tweet1_quotes = 80
            # tweet2_text = "Our retail and e-commerce team works daily to build trust and awareness with simple ideas that help shoppers enjoy smooth buying moments. We want to boost sales by giving real value and honest care. Thank you for standing with us as we grow together. #Retail #Ecommerce #Growth#Up"
            # tweet2_likes = 1500 
            # tweet2_retweets = 150 
            # tweet2_quotes = 90



            UNIVERSAL_MARKDOWN_RULES = textwrap.dedent("""
            ## UNIVERSAL RESPONSE RULES:
            - Carefully read and fully **understand** the **system prompt** and **user question** before responding.
            - **STRICT RULE:** Output only a clean, logical, fully structured **Markdown document**.
            - Do not output JSON objects, arrays, or raw code blocks.
            - Use proper headings (#, ##, ###) and bullet lists (- or *) for structure.
            - Use bold, italic, underline, and Markdown tables (| and -) to maintain clear formatting.
            - **Start directly with the first Markdown element, no preamble or commentary.**
            - The response must be **within 1 line**.
            - Include **2–4 relevant hashtags**.
            - The writing must sound **human, emotional, and story-driven** — never robotic or overly technical.
            - Always return the output in this format:
            s
            """)




            system_prompt = f"""
            You are a social media expert specializing in writing short, engaging Twitter posts for brands and individual users.
            # Brand details:
             - Brand Name: {data['brand_name']}
             - Industry: {data['industry']}
             - Goals: {', '.join(data['goals']) if data['goals'] else 'Not specified'}
            ## User's Recent Tweet Style and personal tone:
                {tweet_data_text}
            Your task:
            - Generate **3 short Twitter post ideas** that fit both the **brand goals** and the **User's Recent Tweet Style and personal tone**.
            - Use the User's Recent Tweet Style and personal tone as inspiration.
            - Keep the tone **natural, authentic, and engaging**.
            - Use **simple language** and **relevant hashtags** when suitable.
            - Each post must be **under 25 words**, and **no emojis or links**.
            ### **Strictly follow these Rules**
            
            {UNIVERSAL_MARKDOWN_RULES}
            
            Return the response in this exact format:
            ##Topic-1  <write the shortest suggestion topic text>
            ##Topic-2  <write the shortest suggestion topic text>
            ##Topic-3  <write the shortest suggestion topic text>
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
    async def generate_campaigns_posts(    
        self,
        # user_name: str,
        campaign_name: str,
        campaign_goal: str,
        summary: str,
        start_date: str,
        end_date: str,
        number_of_posts:int,
        platform:str,


        
    ) -> Tuple[str, str]:
        print("dcijdscodsnoics",campaign_name,campaign_goal,summary,start_date,end_date,number_of_posts,platform)
    #     """
    #     Generate LLM response with context.
    #     Returns a tuple of (chain_of_thought, final_response).
    #     """
        try:
            system_prompt = f"""
                ## System Prompt: Campaign Post Generator

                You are an AI content planner.
                ## Input
                You will receive this input:
                - **campaign name**: {campaign_name} --- This name of the campaign.
                - **campaign goal**: {campaign_goal} --- This main objective of the campaign.
                - **summary**: {summary} --- A brief description of the campaign.
                - **start_date**: {start_date} --- Campaign start date
                - **end_date**: {end_date} --- Campaign end date
                - **number_of_posts**: {number_of_posts} --- Total posts to generate (integer).
                - **platform**: {platform} --- The social media platform (e.g., Instagram, LinkedIn, Twitter, Facebook).


                ## Tasks
                1. Generate exactly **number_of_posts** posts.  
                2. Ensure each post aligns with **campaign_name**, **campaign_goal**, and **summary**.  
                3. Create a **scheduled_time** for each post, distributing them evenly between the **start_date** and **end_date**. If only one post is requested, schedule it on the **start_date**.
                4. Write **short, engaging, and platform-appropriate** content (see Platform Guide below).  
                5. Assign a unique placeholder **platform_post_id** for each post in the format: `campaign_name_post_post_number` 

                ## PLATFORM CONTENT GUIDE
                Adapt content style, length, and emoji use to the specified platform:
                - **Twitter:** Concise, conversational, and timely. Maximum 270 characters for the entire content (including text, hashtags, and emojis). Leverage threads if a concept requires more depth.
                - **Instagram/Facebook:** Highly visual and emotive. Use 1-2 relevant emojis. Maximum 300 characters. Encourage engagement (e.g., "Double-tap if you agree!").
                - **LinkedIn:** Professional, insightful, and value-driven. Maximum 300 characters. Focus on industry insights and professional growth. Minimize casual emojis (e.g., 👍, 🚀).

                ## PROFESSIONAL RULES (STRICT)
                - **Read & Understand:** Carefully analyze the entire prompt and input before generating a response.
                - **Character Limit:** The `content` string must adhere to platform-specific character limits:
                - Twitter: 270 characters max (including text, hashtags, and emojis)
                - Instagram/Facebook: 2,200 characters max
                - LinkedIn: 3,000 characters max
                - **Hashtags:** Include **2–4 relevant hashtags** at the end of the post content. One should be a campaign-specific hashtag (e.g., `#{campaign_name}`).
                - **Tone & Style:** Writing must be **human, emotional, and story-driven**. Avoid robotic and overly technical language. Connect with the audience on a personal level.
                - **Output Format:** You must return the output **only** in the following JSON format. Do not add any other text or commentary.


                """

            
            output_format = """
                {
                    "posts": [
                        {
                            "post_number": 1,
                            "title": "A catchy, concise headline for the post.",
                            "content": "The full post text, written to platform specs, including 2-4 hashtags and emojis. Must adhere to platform character limits.",
                            "scheduled_time": "YYYY-MM-DD",
                            "platform_post_id": "{campaign_name}_post_1"
                        }
                    ]
                }
"""
            system_prompt = system_prompt + output_format
            print("dcijdscodsnoics",system_prompt)
 
        
            final_response = ""
            gpt_messages = [{"role": "user", "content": []}]
            
            # 2️⃣ Add Prompt (acts like system prompt)
            # gpt_messages[0]["content"].append({
            #     "type": "input_text",
            #     "text": prompt
            # })

            
            user_prompt = "Generate posts on the basis of provided parameters like campaigns name, goal, and summary for number of posts within the mention date range."
 
            # 3️⃣ Add Query
            gpt_messages[0]["content"].append(
                {"type": "input_text", "text": f"User Question: {user_prompt}"}
            )

            
            # print("User Questions",system_prompt)
            respone,id = await self.get_campaigns_response(
                system_prompt,
                gpt_messages
                
 
            )

            print("ajndcok",respone)
            respone = json.loads(respone)
            return respone,id
        except Exception as e:
            print("Error in generate_campaigns_posts:", e)
            import traceback
            traceback.print_exc()
            return json.dumps({"error": str(e)}), None
        
    async def get_campaigns_suggestions_response(self, prompt: str,  gpt_messages):
        reasoning_model_name = self.default_reasoning_model
 
        kwargs = {
            "model": reasoning_model_name,
            "instructions": prompt,
            "input": gpt_messages,
            "temperature": 0.03,
        }
 
        # print("Request kwargs:", kwargs)
 
        try:
            # Use asyncio.to_thread to run blocking code in async context
            final_response = await asyncio.to_thread(self.client.responses.create, **kwargs)
 
            # print("Raw response:", final_response)
            # print("Generated suggestions:", final_response.output_text)
 
            return final_response.output_text,final_response.id
 
        except Exception as e:
            print("Error while generating suggestions:", str(e))
            return "Error: Unable to generate suggestions. Please try again."
    async def get_campaigns_suggestion(    
        self,
        # user_name: str,
        brand_name: str,
        industry: str,
        goals: str,
        

        
    ) -> Tuple[str, str]:
        print("dcijdscodsnoics",brand_name,industry,goals)
       
    #     Generate LLM response with context.
    #     Returns a tuple of (chain_of_thought, final_response).
    #     """
        try:
            system_prompt = f"""
            ## System Prompt: Campaign Suggestion Generator

            You are an AI marketing planner.

            ## Input
            You will receive:
            - **brand_name**: {brand_name} — Name of the brand.
            - **industry**: {industry} — Industry the brand belongs to.
            - **goals**: {goals} — A list of high-level brand goals.

            ## Task
            1. Generate **3–4 one-line campaign suggestions**.
            2. Each suggestion must be:
            - Short and clear.
            - Based on the brand_name, industry, and goals.
            - Usable directly as a campaign goal.
            3. Keep the language simple, creative, and marketing-friendly.

            ## Output Format
            Return the suggestions as a numbered list of strings. No extra text or explanation.

            Format Example
            [
                "",
                "",
                "",
                ""
            ]
            """


            print("system_prompt",system_prompt)
 
        
            final_response = ""
            gpt_messages = [{"role": "user", "content": []}]
            
            # 2️⃣ Add Prompt (acts like system prompt)
            # gpt_messages[0]["content"].append({
            #     "type": "input_text",
            #     "text": prompt
            # })

            
            user_prompt = "Generate campaign suggestions on the basis of provided parameters like  name, goal, and industry"
            # 3️⃣ Add Query
            gpt_messages[0]["content"].append(
                {"type": "input_text", "text": f"User Question: {user_prompt}"}
            )

            
            # print("User Questions",system_prompt)
            respone,id = await self.get_campaigns_suggestions_response(
                system_prompt,
                gpt_messages
                
 
            )

            print("ajndcok",respone)
            
            return respone
        except Exception as e:
            print("Error in generate_campaigns_posts:", e)
            import traceback
            traceback.print_exc()
            return json.dumps({"error": str(e)}), None
        
    



# Global LLM service instance
llm_service = LLMService()





