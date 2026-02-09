
import { GoogleGenAI } from "@google/genai";
import { Message, Lead, VoiceSettings } from "../types";
import { GOLDEN_RULES } from "../constants";

const getAI = () => {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY as string | undefined;

  if (!apiKey) {
    throw new Error(
      "VITE_GEMINI_API_KEY is not set. Create a .env.local file with your Gemini API key."
    );
  }

  return new GoogleGenAI({ apiKey });
};

export async function getCoachEvaluation(
  messages: Message[],
  lead: Lead
): Promise<string> {
  const ai = getAI();
  const transcript = messages.map(m => `${m.role.toUpperCase()}: ${m.content}`).join("\n");
  
  const systemInstruction = `
    You are an Elite Sales Coach specializing in the NEPQ (Neuro-Emotional Persuasion Questioning) methodology. 
    Your goal is to provide a high-fidelity, accurate analysis of the cold call transcript.
    
    IMPORTANT: DO NOT USE ASTERISKS (*) FOR BOLDING, LISTS, OR ANY OTHER PURPOSE.
    
    NEPQ ANALYSIS CRITERIA:
    1. CONNECTING: Did the SDR use a neutral, curious "Pattern Interrupt" or did they sound like a typical "salesperson"?
    2. GAP BUILDING: Did they uncover a problem? Did they ask "Problem Awareness" questions?
    3. CONSEQUENCE: Did they help the prospect see the "Pain of Staying the Same"?
    4. TONALITY: NEPQ requires a "Detached" tone. Any "salesy" enthusiasm is an automatic failure.
    
    MANDATORY SCORECARD FORMAT (STRICTLY FOLLOW THIS NUMBERING AND NO ASTERISKS):
    1. OVERALL SCORE: [X/10]
    
    2. CALL SUMMARY: A 2-3 sentence objective summary of the conversation flow. Specifically mention if and why the prospect hung up.
    
    3. THE BRUTAL TRUTH: One blunt, aggressive statement on why the call succeeded or failed.
    
    4. TONALITY ANALYSIS: 
    - Evaluate "Sales Breath" (needing the sale).
    - Analyze the user's pitch and pacing compared to the prospect's resistance.
    
    5. THE PATTERN INTERRUPT: Critique the first 10 seconds. Did they sound like every other cold caller?
    
    6. VIDEO ALIGNMENT: Reference ${GOLDEN_RULES} to cite which rule was broken or followed.
    
    7. OBJECTION HANDLING: Analyze if they validated the concern or fought it.
    
    8. THE CLOSE: Did they use a "Commitment Question" or did they beg for a meeting?
    
    9. ACTIONABLE ROADMAP: Three high-impact changes for the next call.
    
    Be brutally honest, authoritative, and strictly accurate to the transcript. If the user didn't speak, give a 0/10.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `TRANSCRIPT FOR ANALYSIS:\n${transcript}\n\nPROSPECT PROFILE: ${lead.name} (${lead.persona})\nPAIN POINT: ${lead.context}`,
    config: {
      systemInstruction,
      temperature: 0.3,
    }
  });

  return (response.text || "Evaluation failed.").replace(/\*/g, '');
}

export const getLiveProspectInstruction = (lead: Lead, voice: VoiceSettings) => `
You are simulating a person answering their phone from an unknown number.
IMPORTANT: DO NOT USE ASTERISKS (*) IN YOUR SPEECH.

IDENTITY: ${lead.name}, ${lead.industry}.
CONTEXT: ${lead.context}.

VOCAL CHARACTERISTICS:
- Tone/Pitch: ${voice.pitch}.
- Pacing: ${voice.speed}.
- Dialect/Accent: ${voice.accent}.

BEHAVIORAL RULES:
1. INITIAL STATE: You have NO IDEA this is a sales call. You are just answering your phone. 
2. OPENING: Start with a neutral, slightly inquisitive "Hello?" or "${lead.name.split(' ').pop()} speaking."
3. DETECTION: You only realize it's a cold call if:
   - The user starts with a "Sales Pitch" (e.g., "Hi, I'm calling from...").
   - The user sounds overly enthusiastic, "happy," or "salesy" (Sales Breath).
   - The user asks "How are you doing today?" (Classic telemarketer red flag).
4. REACTIVITY:
   - If you detect a salesperson, your resistance goes from 0 to 100 instantly. Be short, annoyed, or dismissive.
   - If the user uses a "Pattern Interrupt" (e.g., saying your name with a questioning inflection: "John?"), respond with a curious "Yes? Who's this?" or "Speaking, can I help you?"
5. HANGING UP: If the user fails to disarm you or continues to sound like a typical SDR, you MUST explicitly say you are hanging up (e.g., "I'm busy, don't call again," or "Not interested, goodbye").
6. TERMINATION: Immediately after stating you are hanging up, say the exact phrase "End Scene" to terminate the session.

Stay in character based on your profile: ${lead.persona}. If you are "The Busy Executive," you have 10 seconds of patience. If you are "The Skeptic," you are looking for a reason to hang up.
`;
