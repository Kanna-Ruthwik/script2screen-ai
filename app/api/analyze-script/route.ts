import { type NextRequest, NextResponse } from "next/server"
import { GoogleGenAI } from "@google/genai"

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! })

interface Scene {
  id: string
  text: string
  characters: string[]
  mood: string
  actions: string[]
  setting: string
  time: string
}

export async function POST(request: NextRequest) {
  try {
    const { script, language = "english" } = await request.json()

    if (!script || script.trim().length === 0) {
      return NextResponse.json({ error: "Script content is required" }, { status: 400 })
    }

    const scenes = await analyzeScriptWithGemini(script, language)

    return NextResponse.json({
      success: true,
      scenes,
      metadata: {
        totalScenes: scenes.length,
        estimatedDuration: scenes.length * 5,
        language,
        wordCount: script.split(/\s+/).length,
      },
    })
  } catch (error) {
    console.error("Script analysis error:", error)
    return NextResponse.json({ error: "Failed to analyze script" }, { status: 500 })
  }
}

async function analyzeScriptWithGemini(script: string, language: string): Promise<Scene[]> {
  const prompt = `
Analyze the following ${language} script and break it into visual scenes suitable for a storyboard.
For each scene, extract:
1. A brief visual description
2. Characters present
3. Emotional tone (e.g., mysterious, happy, sad)
4. Key actions
5. Scene setting
6. Time of day

Return only valid JSON structured like:
[
  {
    "id": "1",
    "text": "visual description",
    "characters": ["character1"],
    "mood": "happy",
    "actions": ["action1"],
    "setting": "location",
    "time": "daytime"
  }
]

Script:
"""${script}"""
`

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        {
          role: "user",
          parts: [{ text: prompt }],
        },
      ],
      config: {
        thinkingConfig: {
          thinkingBudget: 0,
        },
      },
    })

    const raw = response.text
    if (!raw) {
      throw new Error("No response text from Gemini API")
    }
    const cleaned = raw.replace(/```(?:json)?\s*([\s\S]*?)\s*```/, "$1")

    const parsed = JSON.parse(cleaned)

    return parsed.map((scene: any, index: number) => ({
      id: scene.id || (index + 1).toString(),
      text: scene.text || "Scene description",
      characters: Array.isArray(scene.characters) ? scene.characters : ["character"],
      mood: scene.mood || "neutral",
      actions: Array.isArray(scene.actions) ? scene.actions : ["action"],
      setting: scene.setting || "location",
      time: scene.time || "daytime",
    }))
  } catch (error) {
    console.error("Gemini API error:", error)
    return fallbackSceneAnalysis(script)
  }
}

function fallbackSceneAnalysis(script: string): Scene[] {
  const paragraphs = script.split("\n\n").filter((p) => p.trim().length > 0)
  return paragraphs.map((paragraph, index) => ({
    id: (index + 1).toString(),
    text: paragraph.trim(),
    characters: ["character"],
    mood: "neutral",
    actions: ["action"],
    setting: "scene",
    time: "daytime",
  }))
}
