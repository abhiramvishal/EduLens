import { GoogleGenAI, Type } from "@google/genai";
import { ClassroomProfile, Resource, EvaluationScorecard } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export const geminiService = {
  async searchResources(query: string, profile: ClassroomProfile): Promise<Resource[]> {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Search for educational resources for the following query: "${query}". 
      Context: Year ${profile.yearLevel} ${profile.subject} in ${profile.location}. 
      Curriculum: ${profile.curriculum}.
      Return a list of 3-5 high-quality, relevant resources.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              title: { type: Type.STRING },
              source: { type: Type.STRING },
              url: { type: Type.STRING },
              author: { type: Type.STRING },
              date: { type: Type.STRING },
              content: { type: Type.STRING, description: "A brief summary of the resource content" },
              type: { type: Type.STRING, enum: ["article", "video", "worksheet", "lesson-plan"] },
              ipStatus: { type: Type.STRING }
            },
            required: ["id", "title", "source", "url", "content", "type", "ipStatus"]
          }
        }
      }
    });

    try {
      return JSON.parse(response.text || "[]");
    } catch (e) {
      console.error("Failed to parse search results", e);
      return [];
    }
  },

  async evaluateResource(resource: Resource): Promise<EvaluationScorecard> {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Evaluate the following educational resource for quality and safety:
      Title: ${resource.title}
      Content: ${resource.content}
      Source: ${resource.source}
      
      Provide scores (0-100) and plain-English explanations for: Accuracy, Bias, Safety, Age Appropriateness, and Cultural Sensitivity.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            accuracy: { 
              type: Type.OBJECT, 
              properties: { score: { type: Type.NUMBER }, explanation: { type: Type.STRING } } 
            },
            bias: { 
              type: Type.OBJECT, 
              properties: { score: { type: Type.NUMBER }, explanation: { type: Type.STRING } } 
            },
            safety: { 
              type: Type.OBJECT, 
              properties: { score: { type: Type.NUMBER }, explanation: { type: Type.STRING } } 
            },
            ageAppropriateness: { 
              type: Type.OBJECT, 
              properties: { score: { type: Type.NUMBER }, explanation: { type: Type.STRING } } 
            },
            culturalSensitivity: { 
              type: Type.OBJECT, 
              properties: { score: { type: Type.NUMBER }, explanation: { type: Type.STRING } } 
            }
          },
          required: ["accuracy", "bias", "safety", "ageAppropriateness", "culturalSensitivity"]
        }
      }
    });

    try {
      return JSON.parse(response.text || "{}");
    } catch (e) {
      console.error("Failed to parse evaluation", e);
      throw e;
    }
  },

  async adaptResource(resource: Resource, profile: ClassroomProfile, mode: 'standard' | 'extension' | 'support' | 'eald' = 'standard'): Promise<{ content: string; adaptationNotes: string }> {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Adapt the following educational resource for a specific classroom context.
      Mode: ${mode}
      Resource: ${resource.title} - ${resource.content}
      
      Classroom Context:
      Location: ${profile.location}
      Year Level: ${profile.yearLevel}
      Subject: ${profile.subject}
      Student Interests: ${profile.studentInterests.join(", ")}
      Learner Needs: ${profile.learnerNeeds.join(", ")}
      Curriculum: ${profile.curriculum}
      
      Tasks:
      1. Replace generic examples with local references (e.g., local landmarks, history, or sports teams in ${profile.location}).
      2. Adjust language and reading level for ${mode === 'eald' ? 'EAL/D learners' : mode === 'support' ? 'students needing extra support' : mode === 'extension' ? 'high-ability extension students' : 'the specified year level'}.
      3. Incorporate First Nations perspectives relevant to the topic or region if applicable.
      4. Align explicitly with ${profile.curriculum}.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            content: { type: Type.STRING, description: "The fully adapted resource content in Markdown" },
            adaptationNotes: { type: Type.STRING, description: "Summary of changes made" }
          },
          required: ["content", "adaptationNotes"]
        }
      }
    });

    try {
      return JSON.parse(response.text || "{}");
    } catch (e) {
      console.error("Failed to parse adaptation", e);
      throw e;
    }
  },

  async generateLessonPlan(resource: Resource, profile: ClassroomProfile): Promise<{ content: string }> {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate a comprehensive lesson plan based on this resource:
      Title: ${resource.title}
      Context: ${resource.content}
      
      Classroom Profile:
      Year ${profile.yearLevel} ${profile.subject} in ${profile.location}.
      Curriculum: ${profile.curriculum}.
      
      Include: Learning Intentions, Success Criteria, Hook, Explicit Instruction, Guided Practice, Independent Practice, and Plenary.
      Ensure it is localized and adapted to the student interests: ${profile.studentInterests.join(", ")}.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            content: { type: Type.STRING, description: "The full lesson plan in Markdown" }
          },
          required: ["content"]
        }
      }
    });

    try {
      return JSON.parse(response.text || "{}");
    } catch (e) {
      console.error("Failed to parse lesson plan", e);
      throw e;
    }
  }
};
