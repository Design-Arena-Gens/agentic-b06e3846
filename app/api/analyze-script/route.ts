import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || 'sk-placeholder'
})

export async function POST(req: NextRequest) {
  try {
    const { script } = await req.json()

    if (!script) {
      return NextResponse.json({ error: 'Script is required' }, { status: 400 })
    }

    // Use GPT-4 to analyze and break down the script into scenes
    const response = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: 'You are a professional video script analyzer. Break down scripts into distinct scenes with timing and description. Return JSON only.'
        },
        {
          role: 'user',
          content: `Analyze this script and break it into scenes. Each scene should have:
- scene_number: number
- description: detailed visual description
- duration: estimated seconds
- key_elements: array of main visual elements

Script:
${script}

Return as JSON with format: { "scenes": [...] }`
        }
      ],
      temperature: 0.7,
      response_format: { type: 'json_object' }
    })

    const analysis = JSON.parse(response.choices[0].message.content || '{}')

    return NextResponse.json(analysis)
  } catch (error: any) {
    console.error('Script analysis error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to analyze script' },
      { status: 500 }
    )
  }
}
