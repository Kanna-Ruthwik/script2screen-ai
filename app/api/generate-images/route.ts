import { type NextRequest, NextResponse } from "next/server"

interface Scene {
  id: string
  text: string
  characters: string[]
  mood: string
  actions: string[]
  setting: string
  time: string
}

interface ImageGenerationRequest {
  scenes: Scene[]
  style: string
  language: string
}

export async function POST(request: NextRequest) {
  try {
    const { scenes, style = "realistic", language = "english" }: ImageGenerationRequest = await request.json()

    if (!scenes || scenes.length === 0) {
      return NextResponse.json({ error: "Scenes are required for image generation" }, { status: 400 })
    }

    // 🔹 STEP 1: Check Stability API credits
    const credits = await getRemainingCredits()
    if (credits === null) {
      return NextResponse.json({ error: "Failed to fetch credit balance" }, { status: 500 })
    }

    // Assume roughly 1 credit per image — adjust if your model differs
    if (credits < scenes.length) {
      return NextResponse.json({
        error: `Insufficient credits. Available: ${credits}, Required: ${scenes.length}`,
      }, { status: 402 })
    }

    // 🔹 STEP 2: Sequential image generation (one by one)
    const generatedScenes: any[] = []
    for (const scene of scenes) {
      const imageUrl = await generateSceneImage(scene, style)
      generatedScenes.push({ ...scene, imageUrl })
    }

    // 🔹 STEP 3: Return final response
    return NextResponse.json({
      success: true,
      scenes: generatedScenes,
      metadata: {
        style,
        totalImages: generatedScenes.length,
        language,
      },
    })
  } catch (error) {
    console.error("Image generation error:", error)
    return NextResponse.json({ error: "Failed to generate images" }, { status: 500 })
  }
}

/**
 * 🔹 Check Stability API credit balance
 */
async function getRemainingCredits(): Promise<number | null> {
  try {
    const response = await fetch("https://api.stability.ai/v1/user/balance", {
      headers: {
        Authorization: `Bearer ${process.env.STABILITY_API_KEY}`,
      },
    })

    if (!response.ok) throw new Error(`Failed to fetch credits: ${response.statusText}`)

    const data = await response.json()
    return data.credits || 0
  } catch (err) {
    console.error("Credit check failed:", err)
    return null
  }
}

/**
 * 🔹 Generate an image for a single scene
 */
async function generateSceneImage(scene: Scene, style: string): Promise<string> {
  const prompt = createImagePrompt(scene, style)

  try {
    const response = await fetch("https://api.stability.ai/v1/generation/stable-diffusion-xl-1024-v1-0/text-to-image", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.STABILITY_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        text_prompts: [{ text: prompt, weight: 1 }],
        cfg_scale: 7,
        height: 1024,
        width: 1024,
        samples: 1,
        steps: 30,
      }),
    })

    if (!response.ok) {
      throw new Error(`Stability API error: ${response.statusText}`)
    }

    const data = await response.json()
    const imageBase64 = data.artifacts?.[0]?.base64

    if (!imageBase64) throw new Error("No image returned from Stability API")

    return `data:image/png;base64,${imageBase64}`
  } catch (error) {
    console.error(`Error generating image for scene ${scene.id}:`, error)
    // Fallback to placeholder
    return `/placeholder.svg?height=400&width=600&text=${encodeURIComponent(scene.text.substring(0, 30))}`
  }
}

/**
 * 🔹 Construct the image prompt
 */
function createImagePrompt(scene: Scene, style: string): string {
  const stylePrompts = {
    realistic: "photorealistic, high quality, detailed, cinematic lighting",
    anime: "anime style, manga, Japanese animation, colorful, detailed",
    comic: "comic book style, graphic novel, illustrated, bold colors, dynamic",
    sketch: "pencil sketch, hand drawn, artistic, black and white, detailed",
  }

  const basePrompt = scene.text
  const styleModifier = stylePrompts[style as keyof typeof stylePrompts] || stylePrompts.realistic
  const moodModifier = `${scene.mood} atmosphere`
  const timeModifier = `${scene.time} lighting`
  const settingModifier = `${scene.setting} environment`

  return `${basePrompt}, ${styleModifier}, ${moodModifier}, ${timeModifier}, ${settingModifier}, masterpiece, best quality, highly detailed`
}
