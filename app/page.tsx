"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  FileText,
  Brain,
  ImageIcon,
  Wand2,
  AlertCircle,
  CheckCircle,
} from "lucide-react"

interface Scene {
  id: string
  text: string
  characters: string[]
  mood: string
  actions: string[]
  setting: string
  time: string
  imageUrl?: string
  audioUrl?: string
}

interface Project {
  id: string
  title: string
  script: string
  scenes: Scene[]
  status: "draft" | "analyzing" | "generating" | "composing" | "ready" | "error"
  progress: number
  videoUrl?: string
  error?: string
}

export default function Script2ScreenAI() {
  const [currentProject, setCurrentProject] = useState<Project | null>(null)
  const [script, setScript] = useState("")
  const [isProcessing, setIsProcessing] = useState(false)
  const [activeTab, setActiveTab] = useState("input")
  const [selectedStyle, setSelectedStyle] = useState("realistic")
  const [selectedVoice, setSelectedVoice] = useState("natural")
  const [selectedLanguage, setSelectedLanguage] = useState("english")
  const [error, setError] = useState<string | null>(null)

  const handleScriptAnalysis = async () => {
    if (!script.trim()) {
      setError("Please enter a script before analyzing")
      return
    }

    setIsProcessing(true)
    setError(null)

    const newProject: Project = {
      id: Date.now().toString(),
      title: `Project ${new Date().toLocaleDateString()}`,
      script,
      scenes: [],
      status: "analyzing",
      progress: 0,
    }
    setCurrentProject(newProject)

    try {
      // Simulate progress updates
      for (let i = 10; i <= 90; i += 20) {
        await new Promise((resolve) => setTimeout(resolve, 500))
        setCurrentProject((prev) => (prev ? { ...prev, progress: i } : null))
      }

      // Call the actual API endpoint with error handling
      const response = await fetch("/api/analyze-script", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          script,
          language: selectedLanguage,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: "Unknown error occurred" }))
        throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`)
      }

      const data = await response.json()

      if (!data.success || !data.scenes) {
        throw new Error("Invalid response from script analysis service")
      }

      setCurrentProject((prev) =>
        prev
          ? {
            ...prev,
            scenes: data.scenes,
            status: "ready",
            progress: 100,
          }
          : null,
      )
      setActiveTab("storyboard")
    } catch (error) {
      console.error("Script analysis failed:", error)
      const errorMessage = error instanceof Error ? error.message : "Failed to analyze script"
      setError(errorMessage)
      setCurrentProject((prev) => (prev ? { ...prev, status: "error", error: errorMessage, progress: 0 } : null))
    } finally {
      setIsProcessing(false)
    }
  }

  const generateStoryboard = async () => {
    if (!currentProject || currentProject.scenes.length === 0) {
      setError("No scenes available for storyboard generation")
      return
    }

    setError(null)
    setCurrentProject((prev) => (prev ? { ...prev, status: "generating", progress: 0 } : null))

    try {
      // Simulate progress
      for (let i = 20; i <= 80; i += 20) {
        await new Promise((resolve) => setTimeout(resolve, 800))
        setCurrentProject((prev) => (prev ? { ...prev, progress: i } : null))
      }

      const response = await fetch("/api/generate-images", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          scenes: currentProject.scenes,
          style: selectedStyle,
          language: selectedLanguage,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: "Unknown error occurred" }))
        throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`)
      }

      const data = await response.json()

      if (!data.success || !data.scenes) {
        throw new Error("Invalid response from image generation service")
      }

      setCurrentProject((prev) => (prev ? { ...prev, scenes: data.scenes, status: "ready", progress: 100 } : null))
      setActiveTab("storyboard")
    } catch (error) {
      console.error("Image generation failed:", error)
      const errorMessage = error instanceof Error ? error.message : "Failed to generate images"
      setError(errorMessage)
      setCurrentProject((prev) => (prev ? { ...prev, status: "error", error: errorMessage, progress: 0 } : null))
    }
  }
{/*
  const generateVideo = async () => {
    if (!currentProject || currentProject.scenes.length === 0) {
      setError("No scenes available for video generation")
      return
    }

    setError(null)
    setCurrentProject((prev) => (prev ? { ...prev, status: "composing", progress: 0 } : null))

    try {
      // Simulate progress
      for (let i = 15; i <= 75; i += 15) {
        await new Promise((resolve) => setTimeout(resolve, 1000))
        setCurrentProject((prev) => (prev ? { ...prev, progress: i } : null))
      }

      const response = await fetch("/api/compose-video", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          scenes: currentProject.scenes,
          settings: {
            resolution: "1080p",
            aspectRatio: "16:9",
            transitions: true,
            subtitles: true,
          },
        }),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: "Unknown error occurred" }))
        throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`)
      }

      const data = await response.json()

      if (!data.success || !data.videoUrl) {
        throw new Error("Invalid response from video composition service")
      }

      setCurrentProject((prev) =>
        prev
          ? {
            ...prev,
            status: "ready",
            progress: 100,
            videoUrl: data.videoUrl,
          }
          : null,
      )
    } catch (error) {
      console.error("Video composition failed:", error)
      const errorMessage = error instanceof Error ? error.message : "Failed to compose video"
      setError(errorMessage)
      setCurrentProject((prev) => (prev ? { ...prev, status: "error", error: errorMessage, progress: 0 } : null))
    }
  }*/}

  const resetProject = () => {
    setCurrentProject(null)
    setScript("")
    setError(null)
    setActiveTab("input")
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Script2Screen AI</h1>
          <p className="text-lg text-gray-600">Transform your stories into visual masterpieces with AI</p>
        </div>

        {/* Error Alert */}
        {error && (
          <Alert className="mb-6 border-red-200 bg-red-50">
            <AlertCircle className="h-4 w-4 text-red-600" />
            <AlertDescription className="text-red-800">
              {error}
              <Button variant="outline" size="sm" className="ml-4 h-6 text-xs" onClick={() => setError(null)}>
                Dismiss
              </Button>
            </AlertDescription>
          </Alert>
        )}

        {/* Success Alert */}
        {currentProject?.status === "ready" && !error && (
          <Alert className="mb-6 border-green-200 bg-green-50">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-800">
              {currentProject.videoUrl
                ? "Video generated successfully! You can now export and share your creation."
                : currentProject.scenes.length > 0
                  ? "Scenes analyzed successfully! Continue to generate your storyboard."
                  : "Project ready for next steps."}
            </AlertDescription>
          </Alert>
        )}

        {/* Main Content */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="input" className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Script Input
            </TabsTrigger>
            <TabsTrigger
              value="storyboard"
              className="flex items-center gap-2"
              disabled={!currentProject || currentProject.scenes.length === 0}
            >
              <ImageIcon className="w-4 h-4" />
              Storyboard
            </TabsTrigger>
           {/* <TabsTrigger
              value="video"
              className="flex items-center gap-2"
              disabled={!currentProject || currentProject.scenes.length === 0}
            >
              <Video className="w-4 h-4" />
              Video
            </TabsTrigger>
            <TabsTrigger value="export" className="flex items-center gap-2" disabled={!currentProject?.videoUrl}>
              <Download className="w-4 h-4" />
              Export
            </TabsTrigger>*/}
          </TabsList>

          {/* Script Input Tab */}
          <TabsContent value="input" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  Story Input
                </CardTitle>
                <CardDescription>
                  Enter your script or story. Our AI will analyze it and create scenes automatically.
                </CardDescription>
              </CardHeader>
             <CardContent className="space-y-4">
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <div>
                    {/*
                    <Label htmlFor="language">Language</Label>
                    <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="english">English</SelectItem>
                        <SelectItem value="spanish">Spanish</SelectItem>
                        <SelectItem value="hindi">Hindi</SelectItem>
                        <SelectItem value="telugu">Telugu</SelectItem>
                        <SelectItem value="french">French</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>*/}
                    <Label htmlFor="style">Visual Style</Label>
                    <Select value={selectedStyle} onValueChange={setSelectedStyle}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="realistic">Realistic</SelectItem>
                        <SelectItem value="anime">Anime</SelectItem>
                        <SelectItem value="comic">Comic</SelectItem>
                        <SelectItem value="sketch">Sketch</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  </div>
                    {/*<Label htmlFor="voice">Voice Style</Label>
                    <Select value={selectedVoice} onValueChange={setSelectedVoice}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="natural">Natural</SelectItem>
                        <SelectItem value="dramatic">Dramatic</SelectItem>
                        <SelectItem value="cheerful">Cheerful</SelectItem>
                        <SelectItem value="mysterious">Mysterious</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>*/}

                <Textarea
                  placeholder="Enter your story or script here... (up to 5000 words)"
                  value={script}
                  onChange={(e) => setScript(e.target.value)}
                  className="min-h-[300px] resize-none"
                  maxLength={5000}
                />

                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">{script.length}/5000 characters</span>
                  <div className="flex gap-2">
                    {currentProject && (
                      <Button variant="outline" onClick={resetProject} className="bg-white text-gray-700">
                        Reset Project
                      </Button>
                    )}
                    {/*<Button variant="outline" className="bg-white text-gray-700">
                      <Upload className="w-4 h-4 mr-2" />
                      Upload File
                    </Button>*/}
                    <Button
                      onClick={handleScriptAnalysis}
                      disabled={!script.trim() || isProcessing}
                      className="bg-purple-600 hover:bg-purple-700 text-white"
                    >
                      <Brain className="w-4 h-4 mr-2" />
                      {isProcessing ? "Analyzing..." : "Analyze Script"}
                    </Button>
                  </div>
                </div>

                {currentProject && currentProject.status === "analyzing" && (
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Analyzing script...</span>
                      <span>{currentProject.progress}%</span>
                    </div>
                    <Progress value={currentProject.progress} className="w-full" />
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Storyboard Tab */}
          <TabsContent value="storyboard" className="space-y-6">
            {currentProject && currentProject.scenes.length > 0 ? (
              <>
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <ImageIcon className="w-5 h-5" />
                      Generated Storyboard
                    </CardTitle>
                    <CardDescription>
                      AI-generated scenes from your script. Click on any scene to edit or regenerate.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {currentProject.scenes.map((scene, index) => (
                        <Card key={scene.id} className="overflow-hidden">
                          <div className="aspect-video bg-gray-100 relative">
                            <img
                              src={scene.imageUrl || "/placeholder.svg?height=300&width=400"}
                              alt={`Scene ${index + 1}`}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                const target = e.target as HTMLImageElement
                                target.src = "/placeholder.svg?height=300&width=400&text=Scene+" + (index + 1)
                              }}
                            />
                            <div className="absolute top-2 left-2">
                              <Badge variant="secondary">Scene {index + 1}</Badge>
                            </div>
                            <div className="absolute top-2 right-2">
                              <a
                                href={scene.imageUrl}
                                download={`scene-${index + 1}.jpg`}
                                className="absolute top-2 right-2"
                              >
                                <Button size="sm" variant="secondary" className="bg-white/80 text-gray-700">
                                  <Wand2 className="w-3 h-3" />
                                </Button>
                              </a>
                            </div>
                          </div>
                          <CardContent className="p-4">
                            <p className="text-sm text-gray-600 mb-3 line-clamp-3">{scene.text}</p>
                            <div className="space-y-2">
                              <div className="flex flex-wrap gap-1">
                                <Badge variant="outline" className="text-xs">
                                  {scene.mood}
                                </Badge>
                                <Badge variant="outline" className="text-xs">
                                  {scene.setting}
                                </Badge>
                                <Badge variant="outline" className="text-xs">
                                  {scene.time}
                                </Badge>
                              </div>
                              <div className="flex flex-wrap gap-1">
                                {scene.characters.map((char) => (
                                  <Badge key={char} variant="secondary" className="text-xs">
                                    {char}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>

                    <Separator className="my-6" />

                    <div className="flex justify-center gap-4">
                      <Button
                        onClick={generateStoryboard}
                        className="bg-blue-600 hover:bg-blue-700 text-white"
                        disabled={currentProject.status === "generating"}
                      >
                        <Wand2 className="w-4 h-4 mr-2" />
                        {currentProject.status === "generating" ? "Generating..." : "Generate All Scenes"}
                      </Button>
                     {/*} <Button
                        onClick={() => setActiveTab("video")}
                        variant="outline"
                        className="bg-white text-gray-700"
                      >
                        Continue to Video
                      </Button> */}
                    </div>

                    {currentProject.status === "generating" && (
                      <div className="space-y-2 mt-4">
                        <div className="flex justify-between text-sm">
                          <span>Generating images...</span>
                          <span>{currentProject.progress}%</span>
                        </div>
                        <Progress value={currentProject.progress} className="w-full" />
                      </div>
                    )}
                  </CardContent>
                </Card>
              </>
            ) : (
              <Card>
                <CardContent className="text-center py-12">
                  <ImageIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No Storyboard Yet</h3>
                  <p className="text-gray-500 mb-4">Analyze your script first to generate scenes</p>
                  <Button onClick={() => setActiveTab("input")} variant="outline" className="bg-white text-gray-700">
                    Go to Script Input
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Video Tab 
          <TabsContent value="video" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Video className="w-5 h-5" />
                  Video Composition
                </CardTitle>
                <CardDescription>
                  Combine your storyboard with voiceover and effects to create the final video.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Video Settings 
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="resolution">Resolution</Label>
                    <Select defaultValue="1080p">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="720p">720p HD</SelectItem>
                        <SelectItem value="1080p">1080p Full HD</SelectItem>
                        <SelectItem value="4k">4K Ultra HD</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="aspect">Aspect Ratio</Label>
                    <Select defaultValue="16:9">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="16:9">16:9 Landscape</SelectItem>
                        <SelectItem value="9:16">9:16 Portrait</SelectItem>
                        <SelectItem value="1:1">1:1 Square</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="duration">Scene Duration</Label>
                    <Select defaultValue="auto">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="auto">Auto (Based on narration)</SelectItem>
                        <SelectItem value="3s">3 seconds</SelectItem>
                        <SelectItem value="5s">5 seconds</SelectItem>
                        <SelectItem value="10s">10 seconds</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Voiceover Options 
                <div className="space-y-4">
                  <h4 className="font-medium flex items-center gap-2">
                    <Mic className="w-4 h-4" />
                    Voiceover Options
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Card className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                          <Wand2 className="w-5 h-5 text-purple-600" />
                        </div>
                        <div>
                          <h5 className="font-medium">AI Generated</h5>
                          <p className="text-sm text-gray-500">Auto-generate narration from script</p>
                        </div>
                      </div>
                    </Card>
                    <Card className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <Upload className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <h5 className="font-medium">Upload Audio</h5>
                          <p className="text-sm text-gray-500">Use your own voiceover file</p>
                        </div>
                      </div>
                    </Card>
                  </div>
                </div>

                {/* Video Preview 
                {currentProject?.videoUrl ? (
                  <div className="space-y-4">
                    <h4 className="font-medium">Video Preview</h4>
                    <div className="aspect-video bg-black rounded-lg overflow-hidden">
                      <img
                        src={currentProject.videoUrl || "/placeholder.svg?height=400&width=600"}
                        alt="Video preview"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement
                          target.src = "/placeholder.svg?height=400&width=600&text=Video+Preview"
                        }}
                      />
                    </div>
                    <div className="flex justify-center gap-2">
                      <Button variant="outline" className="bg-white text-gray-700">
                        <Play className="w-4 h-4 mr-2" />
                        Play Preview
                      </Button>
                      <Button variant="outline" className="bg-white text-gray-700">
                        <Settings className="w-4 h-4 mr-2" />
                        Edit Timeline
                      </Button>
                      <Button
                        onClick={() => setActiveTab("export")}
                        className="bg-green-600 hover:bg-green-700 text-white"
                      >
                        <Download className="w-4 h-4 mr-2" />
                        Export Video
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Video className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h4 className="font-medium text-gray-900 mb-2">Ready to Create Video</h4>
                    <p className="text-gray-500 mb-4">Generate your video with the current settings</p>
                    <Button
                      onClick={generateVideo}
                      disabled={
                        !currentProject || currentProject.scenes.length === 0 || currentProject.status === "composing"
                      }
                      className="bg-green-600 hover:bg-green-700 text-white"
                    >
                      <Video className="w-4 h-4 mr-2" />
                      {currentProject?.status === "composing" ? "Generating..." : "Generate Video"}
                    </Button>
                  </div>
                )}

                {currentProject && currentProject.status === "composing" && (
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Composing video...</span>
                      <span>{currentProject.progress}%</span>
                    </div>
                    <Progress value={currentProject.progress} className="w-full" />
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent> */

          /* Export Tab 
          <TabsContent value="export" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Download className="w-5 h-5" />
                  Export & Share
                </CardTitle>
                <CardDescription>Download your video or share it directly to social platforms.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {currentProject?.videoUrl ? (
                  <>
                    {/* Export Options 
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <Card className="p-4 text-center">
                        <Download className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                        <h4 className="font-medium mb-1">Download</h4>
                        <p className="text-sm text-gray-500 mb-3">Save to your device</p>
                        <Button size="sm" className="w-full bg-blue-600 hover:bg-blue-700 text-white">
                          Download MP4
                        </Button>
                      </Card>
                      <Card className="p-4 text-center">
                        <Share2 className="w-8 h-8 text-green-600 mx-auto mb-2" />
                        <h4 className="font-medium mb-1">Share Link</h4>
                        <p className="text-sm text-gray-500 mb-3">Get shareable URL</p>
                        <Button size="sm" variant="outline" className="w-full bg-white text-gray-700">
                          Copy Link
                        </Button>
                      </Card>
                      <Card className="p-4 text-center">
                        <Eye className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                        <h4 className="font-medium mb-1">Preview</h4>
                        <p className="text-sm text-gray-500 mb-3">View final result</p>
                        <Button size="sm" variant="outline" className="w-full bg-white text-gray-700">
                          Full Preview
                        </Button>
                      </Card>
                    </div>

                    {/* Social Media Export 
                    <div className="space-y-4">
                      <h4 className="font-medium">Share to Social Media</h4>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        <Button variant="outline" className="bg-white text-gray-700 h-12">
                          YouTube Shorts
                        </Button>
                        <Button variant="outline" className="bg-white text-gray-700 h-12">
                          Instagram Reels
                        </Button>
                        <Button variant="outline" className="bg-white text-gray-700 h-12">
                          TikTok
                        </Button>
                        <Button variant="outline" className="bg-white text-gray-700 h-12">
                          Twitter
                        </Button>
                      </div>
                    </div>

                    {/* Project Info 
                    <div className="bg-gray-50 rounded-lg p-4">
                      <h4 className="font-medium mb-2">Project Details</h4>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-gray-500">Scenes:</span>
                          <span className="ml-2 font-medium">{currentProject.scenes.length}</span>
                        </div>
                        <div>
                          <span className="text-gray-500">Duration:</span>
                          <span className="ml-2 font-medium">~{currentProject.scenes.length * 5}s</span>
                        </div>
                        <div>
                          <span className="text-gray-500">Style:</span>
                          <span className="ml-2 font-medium capitalize">{selectedStyle}</span>
                        </div>
                        <div>
                          <span className="text-gray-500">Language:</span>
                          <span className="ml-2 font-medium capitalize">{selectedLanguage}</span>
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-12">
                    <Download className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No Video to Export</h3>
                    <p className="text-gray-500 mb-4">Create your video first to access export options</p>
                    <Button onClick={() => setActiveTab("video")} variant="outline" className="bg-white text-gray-700">
                      Go to Video Creation
                    </Button>
                  </div>
                )}
                 
              </CardContent>
            </Card>
          </TabsContent> */}
        </Tabs>
      </div>
    </div>
  )
}
