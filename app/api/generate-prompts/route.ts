import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || 'sk-placeholder'
})

export async function POST(req: NextRequest) {
  try {
    const { scenes } = await req.json()

    if (!scenes || !Array.isArray(scenes)) {
      return NextResponse.json({ error: 'Scenes array is required' }, { status: 400 })
    }

    // Generate optimized prompts for Sora 2
    const response = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: 'You are an expert at creating detailed video generation prompts for Sora 2. Create cinematic, highly detailed prompts that include camera movements, lighting, mood, and visual style. Return JSON only.'
        },
        {
          role: 'user',
          content: `Create optimized Sora 2 prompts for these scenes. Each prompt should be:
- Highly detailed and cinematic
- Include camera movement (pan, zoom, tracking, etc)
- Specify lighting and mood
- Mention visual style (realistic, artistic, etc)
- Be 2-3 sentences long

Scenes:
${JSON.stringify(scenes, null, 2)}

Return as JSON with format: { "videoPrompts": [{ "scene_number": 1, "prompt": "...", "duration": 5 }, ...] }`
        }
      ],
      temperature: 0.8,
      response_format: { type: 'json_object' }
    })

    const prompts = JSON.parse(response.choices[0].message.content || '{}')

    return NextResponse.json(prompts)
  } catch (error: any) {
    console.error('Prompt generation error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to generate prompts' },
      { status: 500 }
    )
  }
}
