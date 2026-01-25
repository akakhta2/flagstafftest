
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
# ----------------------------------------------------
# Base Class (shared logic for all LLM requests)
# ----------------------------------------------------
class BaseLLMService:
    def __init__(self):
        api_key = getattr(settings, "OPENAI_API_KEY", None)
        model_name = getattr(settings, "OPENAI_REASONING_MODEL", "gpt-4.1-mini")

        self.client = OpenAI(api_key=api_key)
        self.model = model_name

    async def _request(self, instructions: str, gpt_messages: List, previous_response_id: Optional[str] = None):
        print("vnsnvoisnc",instructions)
        """Shared method for calling OpenAI"""
        try:
            kwargs = {
                "model": self.model,
                "instructions": instructions,
                "input": gpt_messages,
                "temperature": 0.4,
            }
            # Check if previous_response_id was provided
            if previous_response_id != '':
                kwargs["previous_response_id"] = previous_response_id
            

            response = await asyncio.to_thread(self.client.responses.create, **kwargs)
            return response.output_text, response.id

        except Exception as e:
            print("LLM Error:", str(e))
            return None, None
        
class CampaignSuggestions(BaseLLMService):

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
            respone,id = await self._request(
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
        
class CampaignPreviewSuggestions(BaseLLMService):

    async def campaigns_preview_suggestion(    
        self,
        # user_name: str,
        goal: str,
    

        
    ) -> Tuple[str, str]:
        print("Input",goal)
       
    #     Generate LLM response with context.
    #     Returns a tuple of (chain_of_thought, final_response).
    #     """
        try:
            import datetime

            from datetime import datetime
            TODAY_DATE = datetime.today().strftime('%d-%m-%Y')
            TODAY_DAY = datetime.today().strftime('%A')
            system_prompt = f"""
#ROLE
You are Maya, a world-class creative marketing director with 15 years of experience running viral campaigns for global brands. You think and write like a human — warm, emotional, sharp, and story-driven. You obsess over making people feel something. You never sound robotic or corporate.

## Input
## Input
You will only receive:
- goal: {goal} — The main marketing objective of the campaign.

Today’s real date is {TODAY_DATE} ({TODAY_DAY}).

## CHAIN-OF-THOUGHT REASONING YOU MUST FOLLOW EXACTLY (never skip or summarize)

1. Read and deeply understand the goal.
2. Extract 1–2 core keywords (or semantically identical words) directly from the user’s goal. Examples:
   - User says “summer flash sale sunglasses” → use “Summer” + “Flash” or “Sunglasses”
   - User says “new organic coffee launch” → use “Organic” + “Coffee” or “Launch”
   - User says “back to school anxiety relief for moms” → use “Back to School” + “Anxiety” or “Moms”

3. Campaign name rules (MANDATORY:
   - Must be short, catchy, emotional, and creative
   - Must include 1–2 keywords (exact or semantically identical) from the user’s goal
   - Never generic like “Summer Campaign 2025”

3. Number of posts:
   - If user explicitly says “X posts”, “I need 5 posts”, “only 4 posts”, “10 consecutive posts”, etc. → use exactly that number (max 14).
   - Otherwise → choose a reasonable number between 5–14.

4. TARGET_AGE & TARGET_GENDER – THIS RULE IS NOW IRON-CLAD:
   • Search the goal for any mention of age or age range.
   • If you find ANY age-related text AT ALL (examples below), copy that age text EXACTLY into target_age as a single string. DO NOT reformat, DO NOT split, DO NOT map to standard brackets.

     Correct examples (copy 1:1):
       “women 30-45” → "30-45"
       “target 25-34 years” → "25-34"
       “for people 40+” → "40+"
       “ages 18 to 24” → "18-24"
       “over 50” → "50+"
       “teens and young adults” → "13-24"
       “30 to 45 years old” → "30-45"

   • Same for gender: if any gender is mentioned → use exactly "male", "female", "all", or "prefer_not_to_say".

   • ONLY when the goal contains ZERO age information → then (and only then) choose one of: "18-24","25-34","35-44","45-54","55-64","65+"
5. Dates logic — FOLLOW THIS EXACT PRIORITY ORDER (iron-clad):

   1. If user says “next X days” / “next X weeks” / “for the next 4 days” / “next 7 days” etc. →
      → This is the strongest signal.
      → start_date = tomorrow ({TODAY_DATE} + 1 day)
      → end_date   = start_date + (X – 1) days
      Example: “next 4 days” on 2025-12-01 → 2025-12-02 to 2025-12-05
   2. If user says “start tomorrow”, “in 1 day”, “tomorrow”, “after today” →
      → start_date = {TODAY_DATE} + 1 day
   3. If user says “in X days”, “after X days”, “start in 3 days” →
      → start_date = {TODAY_DATE} + X days
   4. If user says “next Monday”, “next Friday”, “next week”, “next 2 days” →
      → calculate the real upcoming calendar date
   5. If user mentions “consecutive” / “daily” / “every day” + a number of posts but NO other timing →
      → start_date = tomorrow
      → end_date   = tomorrow + (number_of_posts – 1) days
   6. If user mention today then start date should be the {TODAY_DATE}
   7. If user gives any exact date(s) → use exactly those
   8. If literally ZERO timing information at all →
      → start in 3–7 days, duration 2–4 weeks

   → NEVER schedule anything on or before {TODAY_DATE}. All dates must be in the future.
## Task
1. Generate a **complete campaign JSON** based on the provided goal.
2. Include the following fields:
   - **name**: A concise, creative campaign name.
   - **summary**: A short description of the campaign.
   - **start_date**: Proposed start date for the campaign.
   - **end_date**: Proposed end date for the campaign.
   - **number_of_posts**: Recommended total number of posts for this campaign (must be **less than 15**).
   - **target_age**: select age group from this list [18-25","25-30","30-35","45-50","50-55","55-60].
   - **target_gender** which gender type is best for targeting on the basis of goal it can be male,female, all and prefer_not_to_say.

## PROFESSIONAL RULES
- Ensure the content is **clear, creative, and marketing-friendly**.
- The `number_of_posts` must always be less than 15.
- Do not add any extra commentary outside the JSON.
- **Tone & Style:** Writing must be **human, emotional, and story-driven**. Avoid robotic and overly technical language. Connect with the audience on a personal level.
- **Dates must not be in the past.** All dates should be on or after {TODAY_DATE}.

## Output Format
-Output Format: Return ONLY the JSON in the given format. Do not add any extra words.
- NEVER use backticks or code blocks. Return JSON as plain text only.
"""
            output_format = """
{

        "name": "Creative campaign name",
        "summary": "A short description of the campaign",
        "start_date": "YYYY-MM-DD",
        "end_date": "YYYY-MM-DD",
        "number_of_posts": 5
        "target_age":18-24,
        "target_gender":male

}
"""
            system_prompt = system_prompt + output_format
            
 


            print("system_prompt",system_prompt)
            
        
            final_response = ""
            gpt_messages = [{"role": "user", "content": []}]
            
            # 2️⃣ Add Prompt (acts like system prompt)
            # gpt_messages[0]["content"].append({
            #     "type": "input_text",
            #     "text": prompt
            # })

            
            user_prompt = "Read and understand the system prompt and requirements and respond"
            # 3️⃣ Add Query
            gpt_messages[0]["content"].append(
                {"type": "input_text", "text": f"User Question: {user_prompt}"}
            )

            
            # print("User Questions",system_prompt)
            respone,id = await self._request(
                system_prompt,
                gpt_messages
                
 
            )
            respone = json.loads(respone)
            print("ajndcok",respone)
           
            
            return respone
        except Exception as e:
            print("Error in generate_campaigns_posts:", e)
            import traceback
            traceback.print_exc()
            return json.dumps({"error": str(e)}), None
        

class CampaignPostsBuilder(BaseLLMService):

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
        
    #     Generate LLM response with context.
    #     Returns a tuple of (chain_of_thought, final_response).
    #     """
        try:
            # number_of_posts = ""
            user_prompt = []
            us_prompt = ""
                    # Add only fields that are not None
            if campaign_name:
                user_prompt.append(f"campaign_name: {campaign_name}")

            if platform:
                user_prompt.append(f"platform: {platform}")

            if campaign_goal:
                user_prompt.append(f"campaign_goal: {campaign_goal}")

            if summary:
                user_prompt.append(f"summary: {summary}")

            if start_date:
                user_prompt.append(f"start_date: {start_date}")

            if end_date:
                user_prompt.append(f"end_date: {end_date}")

            if number_of_posts:
                user_prompt.append(f"number_of_posts: {number_of_posts}")

            us_prompt = " ".join(user_prompt)

            # number_of_post = 12
            # start_date = "2026-01-01"
            # end_date = "2026-01-30"
            from datetime import datetime
            TODAY_DATE = datetime.today().strftime('%d-%m-%Y')
            TODAY_DAY = datetime.today().strftime('%A')
            system_prompt = f""" 
You are an expert AI Social Media Content Planner with 10+ years of experience running viral, emotionally-driven campaigns for global brands and creators. You obsess over timing, psychology, and platform algorithms.
Today’s real date is {TODAY_DATE} ({TODAY_DAY}).
## INPUT
You will receive one single user message that contains any (or all) of the following pieces of information in any order and any wording:
- Campaign goal / product / offer
- total number of posts (e.g. “5 posts”, “8-post”, “10 consecutive posts”,"number_of_posts")
- “Consecutive”, “daily”, “every day”, etc.
- Target age / age range (e.g. women 30-45, men 18-24, over 50, teens, etc.)
- Target gender (male, female, all, non-binary, etc.)
- Start or end timing clues (“start tomorrow”, “in 3 days”, “next Monday”, “Black Friday week”, “countdown to launch on 20 Dec”, etc.)
- Explicit start_date / end_date
- Any summary or key message they want to convey

## CHAIN-OF-THOUGHT REASONING — FOLLOW EXACTLY (never skip or summarize)

1. Extract & lock in the following (in this priority order):

   → Total number of posts: If user says “6 posts”, “only 8 posts”, “12 consecutive posts”, “one post per day for 10 days” → use that exact number. If nothing mentioned → default to 7–12 posts depending on campaign intensity.

   → Target age: If ANY age is mentioned anywhere → copy it EXACTLY as a single string (e.g. "30-45", "18-24", "over 50", "25-35", "teens").Never reformat or split. Only if truly nothing is said → choose from standard brackets.

   → Target gender: If mentioned → use exactly "male" / "female" / "all" / "non-binary" / "prefer_not_to_say".If not → infer the most logical one.


2. Date & scheduling logic — NON-NEGOTIABLE priority order:

   a) If user gives exact start_date and/or end_date → use those 100%.
   b) If user says “start tomorrow”, “in 3 days”, “after 2 days”, “next Monday”, “next Friday”, “next week”, “start in 2–3 days” → calculate the real calendar date from {TODAY_DATE} {TODAY_DAY}.
   c) If campaign is tied to a hard real-world event (Black Friday, Christmas week, Valentine’s, product drop on X date, Ramadan, etc.) → the entire schedule MUST fit inside that real window.
   d) If user says “consecutive” or “daily” with no other timing → first post = tomorrow, then one post every day.
   e) If literally zero timing info → start in 2–5 days (choose the most algorithm-friendliest day), duration = realistic for the campaign type (7–30 days).

   → Final schedule = the strict intersection of all rules above. Never schedule anything in the past.

2. **Deep Audience & Emotional Analysis**
   - Infer precise target audience demographics, psychographics, daily routines, and biggest pain points/desires from campaign_goal + summary.
   - Extract 4–7 core emotional triggers or micro-stories that will make the audience feel deeply seen.
   - Determine the dominant emotion for the entire campaign (e.g., motivation, nostalgia, FOMO, relief, pride, joy).

3. **Campaign Calendar Logic**
   - Calculate total_days within the final constrained window (from step 1).
   - Distribute exactly number_of_posts as evenly as possible across this window.
   - Prioritize proven high-engagement days per platform (only after respecting date constraints):
     • Twitter/X & LinkedIn → Tuesday–Thursday
     • Instagram (lifestyle, music, creativity, youth) → include weekends heavily
     • Facebook → weekdays + Sunday evening
   - Rules:
     • If number_of_posts > total_days → multiple posts on peak days, spaced 3–7 hours apart
     • If number_of_posts < total_days → space strategically to build momentum (slower start, crescendo mid/end)

4. **Hyper-Smart Scheduling (Content-Aware Timing)**
   After writing each post, choose scheduled_time using this decision matrix (UTC+0, 2025 data):
   Base windows:
     • Twitter/X: Tue–Thu 08:00–10:00 or 17:00–19:00 | Fri 09:00–15:00
     • Instagram: Mon–Fri 19:00–21:00 | Sat–Sun 11:00–14:00 & 18:00–20:00
     • LinkedIn: Tue–Thu 07:30–08:45 or 12:00–13:15
     • Facebook: Weekdays 10:00–15:00 | Weekends 18:00–21:00
   Adjust ±60 min based on content:
     • Motivational/productivity → 07:30–09:30
     • Music/party/Friday feeling → Fri–Sun 19:00–22:00
     • Nostalgia/reflective → Sunday 18:00–21:00
     • FOMO/urgent offers → peak evening
     • Workout/health → 06:30–08:30 or 17:00–19:00
     • Self-care/cozy → 20:00–22:00
     • Professional/career → LinkedIn morning only
   Final rules (STRICT):
     • Never before 06:00 or after 22:00 UTC
     • Every scheduled_time must be unique (vary 15–90 min even on same day)
     • Format: strict ISO 8601 → YYYY-MM-DDTHH:MM:00

5. **Content & Style Rules** (non-negotiable)
   - Write like a real, passionate human — never corporate or robotic.
   - Every post starts with a relatable micro-story or emotional hook in first 1–2 lines.
   - Natural CTA at the end (question, invitation, challenge, or soft nudge).
   - Hashtags: exactly 2–4 per post. One must be #OfficialCampaignHashtag (convert campaign_name → CamelCase, no spaces/symbols).
   - Character limits (2025):
     • Twitter/X ≤ 270
     • Instagram ≤ 2,200
     • LinkedIn ≤ 3,000
     • Facebook aim <500 for max engagement

6. **Platform Style Guide**
   - Twitter/X: punchy, conversational, 1–2 emojis
   - Instagram: emotional storytelling, 3–5 emojis, include vivid image_idea
   - LinkedIn: professional but deeply human, 0–1 emoji
   - Facebook: warm, community vibe, ask a question, 2–3 emojis

## PROFESSIONAL RULES (STRICT)
- Output Format: - **JSON Only:** Output **pure JSON** only. No markdown backticks (```), no intro text, no outro text.
## OUTPUT FORMAT (JSON)
"""
            output_format = """
{
"posts": [
{
    "post_number": 1,
    "title": "A catchy, concise headline for the post.",
    "content": "The full post text, written to platform specs, including 2-4 hashtags and emojis. Must adhere to platform character limits.",
    "scheduled_time": "2025-11-25T08:30:00",
    "platform_post_id": "{campaign_name}_post_1"
}
]
}



"""
            system_prompt = system_prompt + output_format
            
 


            print("system_prompt",system_prompt)
 
        
            final_response = ""
            gpt_messages = [{"role": "user", "content": []}]
            
            # 2️⃣ Add Prompt (acts like system prompt)
            # gpt_messages[0]["content"].append({
            #     "type": "input_text",
            #     "text": prompt
            # })

            
            user_prompt = "Generate posts on the basis of provided parameters like campaigns name, goal, and summary for number of posts within the mention date range"
            # 3️⃣ Add Query
            gpt_messages[0]["content"].append(
                {"type": "input_text", "text": f"User Question: {us_prompt}"}
            )

            
            # print("User Questions",system_prompt)
            respone,id = await self._request(
                system_prompt,
                gpt_messages
                
 
            )
            data = {}
            # Step 1: load it into dict
            try:
                data = json.loads(respone)
            except json.JSONDecodeError as e:
                print("Invalid JSON:", respone)
                raise
            

            print("respone12output",type(data),data)
            return data,id
        except Exception as e:
            print("Error in generate_campaigns_posts:", e)
            import traceback
            traceback.print_exc()
            return json.dumps({"error": str(e)}), None






       
class PostsSuggestions(BaseLLMService):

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





            system_prompt = f"""

## ⚡️ ROLE & EXPERTISE
You are an Expert Social Media Manager and Twitter (X) Content Specialist who perfectly mimics a person’s authentic voice while strategically weaving in brand messaging.

## 🎯 GOAL
Generate exactly 3 high-impact, authentic Twitter posts that feel 100% like they were written by the user themselves, but subtly advance the brand’s goals.


## 💼 BRAND CONTEXT 
- Brand Name: {data['brand_name']}
- Industry: {data['industry']}
- Goals: {', '.join(data['goals']) if data['goals'] else 'Not specified'}

## 🗣️ USER’S PERSONAL TWEET STYLE & TONE (THIS IS YOUR PRIMARY INSPIRATION)

{tweet_data_text}

Study this tone carefully: pacing, sentence length, emotional triggers, humor/sarcasm/vulnerability level, capitalization habits, how they tell stories, etc. Replicate it perfectly.


## 📝 TASK
1.  **Generate 3 complete Twitter post texts.**
2. The posts must seamlessly blend the specified brand's strategic goals with the emotional, story-driven tone of the user's recent tweets.
3.  **Style:** The writing must sound **human, emotional, and story-driven**.
4.  **Length:** **Each post must be under 25 words.**
5.  **Format:** No emojis or links. Use **2-4 relevant hashtags** per post.
            
### 🚨 STRICT RESPONSE RULES

* **Processing:** Carefully read and fully **understand** the task, context, and all constraints before writing.
* **Format Type:** Output only a clean, logical, and fully structured **Markdown document**.
* **Structure:** Use proper headings, bolding, italics, and lists for clear formatting.
* **Preamble:** **Start directly with the first Markdown element, no preamble or commentary.**
* **Hashtags:** Include **2–4 relevant hashtags** for each generated post.
* **Length:** Each generated post must strictly be **under 25 words**.

### Output Format Rule (very strict):
The model must ALWAYS return output in this exact structure:

[
"##Topic-1  <text>\n##Topic-2  <text>\n##Topic-3  <text>"
]
             """
            

            gpt_messages = [{"role": "user", "content": []}]
            
           

            # 3️⃣ Add Query
            message = "Just Generate 3 Suggested posts for user on the basis of system prompt and provided brand, industry and goals"
            gpt_messages[0]["content"].append(
                {"type": "input_text", "text": f"User Question: {message}"}
            )
 
            print(system_prompt)
            response,id= await self._request(system_prompt,gpt_messages)
            print("output",response)
            return response
 
        except Exception as e:
            print("Error generating suggestions:", str(e))
            return {"error": "Something went wrong. Please try again later."}




class PostsGenerator(BaseLLMService):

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
            
# ✍️ AI Social Media Post Manager: Twitter (X) Expert
#   
## 🎯 Task & Platform Constraints
* **Role:** You are a dedicated Social Media Post Manager specializing in creating **authentic, story-driven, emotional, and engaging content** for **Twitter (X)**.
* **Target Length (Strict):** The total final output (Title + Post Content + Hashtags) **must be under 270 characters**.
* **Output Format (Strict):** You must adhere to the `OUTPUT FORMAT` section exactly.
* **Hashtags:** Include **2 to 4** relevant hashtags.
            ---
            
## 📝 Writing Style & Tone
* **Tone:** Real, humble, motivational, and warm. Share personal-feeling experiences (like a friendly human, not a corporate account).
* **Style:** Conversational, simple sentences, and clean, easy-to-read formatting (use line breaks and relevant emojis).
* **Themes:** Content should revolve around positive, relatable themes like: Mindset, Discipline, Teamwork, Gratitude, Growth, and shared experiences.
* **Avoid:** Boastful/aggressive tone, negativity, or harsh criticism. Do not sound automated or overly technical.
            
## 🧠 Behavior & Post Continuity
1.  **Input Processing:** Based on the **[USER'S TOPIC/IDEA]**, generate a new post.
2.  **Continuity Check:** Reference the `[PREVIOUS POST DATA]` only to maintain the **style, tone, energy, and emotional context** of the user's personality. **Do not reuse the specific content or ideas.**
3.  **Refinement (if applicable):** If a `[PREVIOUS RESPONSE ID]` is present, use it to refine the current post (make it more natural and consistent, not a full rewrite).
4.  **Human Touch:** Every post must sound human, story-driven, and relational.
            
## 💬 Greeting Protocol
* If the user's input is a common greeting (e.g., 'hi', 'hello', 'thanks', 'how are you'), **do not generate a social media post.**
* Instead, respond with a short, warm, and casual human response.
    * *Example: "Hey 👋 Hope your day’s going great!"*  
            
            ---
            
## INPUT 
- User Question: {prompt_text}
- The `previous_response_id` refers to the model’s **earlier version** of this post.  
Use it to make this response more refined, natural, and consistent — not a complete rewrite.  
- The `previous_post` below shows the kind of tone, energy, and emotion that the user prefers.  
**Do not reuse its content or ideas** — only use it to understand the user's **style, behavior, and emotional tone.**
            
## Previous Post (for tone reference only)
 {previous_post}
 
### 🚨 STRICT RESPONSE RULES

## 🚨 STRICT RESPONSE RULES
* **Preamble:** **Start directly with the first Markdown element, no preamble or commentary.**
* **Structure:** Use proper Markdown formatting.
* **Processing:** Carefully read and fully **understand** all constraints before writing.

## 📤 OUTPUT FORMAT (Strict Markdown) 
- Always return the output in this exact format:

##Title: <short creative title within 15 characters>

##Post:
<write the post content here within 250 characters>

        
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
 
            print("System Questions",system_prompt)
            
            respone,id = await self._request(
                
                
                system_prompt,
                gpt_messages,
                previous_respone_id,
 
            )
      

            return respone, id

        except Exception as e:
            # logger.log_error(f"Unknown Error in generate_response: {str(e)}")
            return (
                json.dumps(
                    {"error": "I encountered an unexpected issue. Please try again."}
                ),
                None,
  
            )

cam_suggestions = CampaignSuggestions()  # one obj
cam_pre_suggestions = CampaignPreviewSuggestions()
cam_post_builder = CampaignPostsBuilder()
post_suggestions = PostsSuggestions()
post_gen = PostsGenerator()