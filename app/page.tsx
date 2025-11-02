'use client'

import { useState } from 'react'
import { Film, Sparkles, Clock, CheckCircle, Loader2, Upload } from 'lucide-react'

export default function Home() {
  const [script, setScript] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [progress, setProgress] = useState(0)
  const [videoUrl, setVideoUrl] = useState('')
  const [error, setError] = useState('')
  const [logs, setLogs] = useState<string[]>([])

  const addLog = (message: string) => {
    setLogs(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`])
  }

  const generateVideo = async () => {
    if (!script.trim()) {
      setError('Please enter a script')
      return
    }

    setIsGenerating(true)
    setProgress(0)
    setVideoUrl('')
    setError('')
    setLogs([])

    addLog('Starting video generation...')

    try {
      // Step 1: Analyze script
      setProgress(10)
      addLog('Analyzing script structure...')

      const analysisResponse = await fetch('/api/analyze-script', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ script })
      })

      if (!analysisResponse.ok) throw new Error('Script analysis failed')
      const analysis = await analysisResponse.json()

      setProgress(20)
      addLog(`Script broken into ${analysis.scenes.length} scenes`)

      // Step 2: Generate video prompts
      setProgress(30)
      addLog('Creating optimized prompts for Sora 2...')

      const promptsResponse = await fetch('/api/generate-prompts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scenes: analysis.scenes })
      })

      if (!promptsResponse.ok) throw new Error('Prompt generation failed')
      const prompts = await promptsResponse.json()

      setProgress(50)
      addLog(`Generated ${prompts.videoPrompts.length} video prompts`)

      // Step 3: Generate videos with Sora 2
      setProgress(60)
      addLog('Generating videos with Sora 2...')

      const videoResponse = await fetch('/api/generate-video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompts: prompts.videoPrompts })
      })

      if (!videoResponse.ok) throw new Error('Video generation failed')
      const videoData = await videoResponse.json()

      setProgress(90)
      addLog('Videos generated successfully')

      // Step 4: Stitch videos together
      addLog('Stitching video segments...')

      const stitchResponse = await fetch('/api/stitch-video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ videoUrls: videoData.videos })
      })

      if (!stitchResponse.ok) throw new Error('Video stitching failed')
      const finalVideo = await stitchResponse.json()

      setProgress(100)
      addLog('Video generation complete!')
      setVideoUrl(finalVideo.url)

    } catch (err: any) {
      setError(err.message || 'An error occurred during video generation')
      addLog(`Error: ${err.message}`)
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Film className="w-12 h-12 text-purple-400" />
            <h1 className="text-5xl font-bold text-white">Video AI Agent</h1>
            <Sparkles className="w-12 h-12 text-purple-400" />
          </div>
          <p className="text-xl text-purple-200">Transform scripts into cinematic videos with Sora 2</p>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Input Panel */}
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 shadow-2xl border border-white/20">
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
              <Upload className="w-6 h-6" />
              Script Input
            </h2>
            <textarea
              value={script}
              onChange={(e) => setScript(e.target.value)}
              placeholder="Enter your video script here...&#10;&#10;Example:&#10;Scene 1: A sunrise over the mountains&#10;Scene 2: A person hiking up a trail&#10;Scene 3: Reaching the summit with arms raised in triumph"
              className="w-full h-96 bg-white/5 text-white rounded-xl p-4 resize-none focus:outline-none focus:ring-2 focus:ring-purple-400 border border-white/10 placeholder-gray-400"
              disabled={isGenerating}
            />

            <button
              onClick={generateVideo}
              disabled={isGenerating || !script.trim()}
              className="w-full mt-4 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 disabled:from-gray-500 disabled:to-gray-600 disabled:cursor-not-allowed text-white font-bold py-4 px-6 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 shadow-lg"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Generating Video...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  Generate Video
                </>
              )}
            </button>

            {error && (
              <div className="mt-4 bg-red-500/20 border border-red-500 rounded-lg p-4 text-red-200">
                {error}
              </div>
            )}
          </div>

          {/* Output Panel */}
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 shadow-2xl border border-white/20">
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
              <Film className="w-6 h-6" />
              Video Output
            </h2>

            {/* Progress Bar */}
            {isGenerating && (
              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-white font-medium">Progress</span>
                  <span className="text-purple-300">{progress}%</span>
                </div>
                <div className="w-full bg-white/10 rounded-full h-3 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-purple-500 to-pink-500 h-full transition-all duration-500 rounded-full"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            )}

            {/* Video Preview */}
            {videoUrl ? (
              <div className="mb-4">
                <video
                  controls
                  className="w-full rounded-xl shadow-lg"
                  src={videoUrl}
                >
                  Your browser does not support the video tag.
                </video>
                <div className="flex items-center gap-2 mt-4 text-green-400">
                  <CheckCircle className="w-5 h-5" />
                  <span>Video generated successfully!</span>
                </div>
              </div>
            ) : (
              <div className="bg-white/5 rounded-xl h-64 flex items-center justify-center border border-white/10 border-dashed mb-4">
                <div className="text-center text-gray-400">
                  <Film className="w-16 h-16 mx-auto mb-2 opacity-50" />
                  <p>Your video will appear here</p>
                </div>
              </div>
            )}

            {/* Logs */}
            <div className="bg-black/30 rounded-xl p-4 h-48 overflow-y-auto">
              <h3 className="text-white font-semibold mb-2 flex items-center gap-2">
                <Clock className="w-4 h-4" />
                Processing Log
              </h3>
              {logs.length === 0 ? (
                <p className="text-gray-400 text-sm">Waiting to start...</p>
              ) : (
                <div className="space-y-1">
                  {logs.map((log, idx) => (
                    <p key={idx} className="text-green-300 text-sm font-mono">
                      {log}
                    </p>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Features */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white/5 backdrop-blur-lg rounded-xl p-6 border border-white/10">
            <Sparkles className="w-8 h-8 text-purple-400 mb-3" />
            <h3 className="text-white font-bold text-lg mb-2">AI-Powered</h3>
            <p className="text-purple-200 text-sm">Leverages Sora 2 for ultra-realistic video generation</p>
          </div>
          <div className="bg-white/5 backdrop-blur-lg rounded-xl p-6 border border-white/10">
            <Clock className="w-8 h-8 text-purple-400 mb-3" />
            <h3 className="text-white font-bold text-lg mb-2">Long-Form Videos</h3>
            <p className="text-purple-200 text-sm">Create extended videos from multi-scene scripts</p>
          </div>
          <div className="bg-white/5 backdrop-blur-lg rounded-xl p-6 border border-white/10">
            <CheckCircle className="w-8 h-8 text-purple-400 mb-3" />
            <h3 className="text-white font-bold text-lg mb-2">Automated Pipeline</h3>
            <p className="text-purple-200 text-sm">Full workflow from script to final video</p>
          </div>
        </div>
      </div>
    </main>
  )
}
