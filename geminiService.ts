
import { GoogleGenAI, Type } from "@google/genai";
import { AI_PO_SYSTEM_INSTRUCTION } from "./constants";

const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

const extractJson = (text: string | undefined) => {
  if (!text) return null;
  let cleanText = text.trim();
  
  if (cleanText.startsWith('```')) {
    const lines = cleanText.split('\n');
    if (lines[0].startsWith('```')) lines.shift();
    if (lines[lines.length - 1].startsWith('```')) lines.pop();
    cleanText = lines.join('\n').trim();
  }

  try {
    return JSON.parse(cleanText);
  } catch (e) {
    const startIdx = cleanText.indexOf('{');
    const endIdx = cleanText.lastIndexOf('}');
    if (startIdx === -1 || endIdx === -1) return null;
    try {
      const jsonStr = cleanText.substring(startIdx, endIdx + 1);
      return JSON.parse(jsonStr.replace(/[\u0000-\u001F\u007F-\u009F]/g, ""));
    } catch { return null; }
  }
};

export const generateProductCore = async (context: string) => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `SYNTHESIZE STRATEGIC DOSSIER.
INPUT DATA (IDEATION & DISCOVERY):
${context}

YOU MUST GENERATE A COMPREHENSIVE PRODUCT PLAN INCLUDING:
1. Executive Vision & ROI Outlook.
2. North Star Metric.
3. Market Intelligence (SWOT and Competitors).
4. Prioritized Technical Backlog with RICE scores.
5. Strategic Roadmap Phases.
6. Stakeholder Nexus Reports (CEO, Engineering, Marketing, and Operations).

STRICT ADHERENCE TO JSON SCHEMA REQUIRED.`,
    config: {
      systemInstruction: AI_PO_SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      thinkingConfig: { thinkingBudget: 0 },
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          projectName: { type: Type.STRING },
          stage: { type: Type.STRING },
          healthScore: { type: Type.NUMBER },
          concept: {
            type: Type.OBJECT,
            properties: {
              vision: { type: Type.STRING },
              elevatorPitch: { type: Type.STRING },
              targetMarketSize: { type: Type.STRING }
            },
            required: ["vision", "elevatorPitch", "targetMarketSize"]
          },
          marketIntelligence: {
            type: Type.OBJECT,
            properties: {
              competitors: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    advantage: { type: Type.STRING },
                    threatLevel: { type: Type.STRING }
                  }
                }
              },
              swot: {
                type: Type.OBJECT,
                properties: {
                  strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
                  weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
                  opportunities: { type: Type.ARRAY, items: { type: Type.STRING } },
                  threats: { type: Type.ARRAY, items: { type: Type.STRING } }
                }
              }
            }
          },
          northStarMetric: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              definition: { type: Type.STRING },
              target: { type: Type.STRING }
            },
            required: ["name", "definition", "target"]
          },
          backlog: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                title: { type: Type.STRING },
                type: { type: Type.STRING },
                priority: { type: Type.STRING },
                reach: { type: Type.NUMBER },
                impact: { type: Type.NUMBER },
                confidence: { type: Type.NUMBER },
                effort: { type: Type.NUMBER },
                estimatedHours: { type: Type.NUMBER },
                reasoning: { type: Type.STRING },
                functionalBrief: { type: Type.STRING }
              }
            }
          },
          roadmap: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                phase: { type: Type.STRING },
                focus: { type: Type.STRING },
                duration: { type: Type.STRING },
                items: { type: Type.ARRAY, items: { type: Type.STRING } }
              }
            }
          },
          communicationPack: {
            type: Type.OBJECT,
            properties: {
              ceoReport: {
                type: Type.OBJECT,
                properties: {
                  executiveSummary: { type: Type.STRING },
                  financialOutlook: { type: Type.STRING },
                  strategicAlignment: { type: Type.STRING },
                  projectedROI: { type: Type.STRING }
                }
              },
              engReport: {
                type: Type.OBJECT,
                properties: {
                  techVision: { type: Type.STRING },
                  architecturePrinciples: { type: Type.STRING },
                  apiEndpoints: { type: Type.ARRAY, items: { type: Type.STRING } },
                  databaseSchema: { type: Type.STRING },
                  logicFlow: { type: Type.STRING }
                }
              },
              marketingReport: {
                type: Type.OBJECT,
                properties: {
                  valueProposition: { type: Type.STRING },
                  messagingHouse: { type: Type.STRING },
                  launchPlan: { type: Type.STRING },
                  acquisitionFunnel: { type: Type.STRING }
                }
              },
              opsReport: {
                type: Type.OBJECT,
                properties: {
                  supportFaq: { type: Type.STRING },
                  operationalRisks: { type: Type.STRING },
                  userEmpathyGuide: { type: Type.STRING },
                  scalabilityPlan: { type: Type.STRING }
                }
              },
              finalVerdict: { type: Type.STRING }
            },
            required: ["ceoReport", "engReport", "marketingReport", "opsReport", "finalVerdict"]
          }
        },
        required: ["projectName", "stage", "healthScore", "concept", "northStarMetric", "backlog", "roadmap", "communicationPack"]
      }
    }
  });
  return extractJson(response.text);
};

export const getAdvisorAdvice = async (question: string, context: string, persona: string) => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Consultant Persona: ${persona}.
Context: ${context}
User Query: ${question}

Provide actionable, brief strategic guidance.`,
    config: { thinkingConfig: { thinkingBudget: 0 } }
  });
  return response.text;
};
