# Script2Screen AI

**Script2Screen AI** is a web application that transforms your written stories or scripts into AI-generated visual storyboards. Users can generate scenes in different styles and preview them directly in the browser.  

[Watch Storyboard Demo Video](https://drive.google.com/file/d/19pbPSUsrmKWkN29E1ebNr_xlLt6hnAQt/preview)
---

## Features

- **Script Analysis**: Automatically splits your story into scenes using AI.  
- **Scene Generation**: Generate visual representations of each scene in multiple styles:
  - Realistic
  - Anime
  - Comic
  - Sketch  
- **Scene Metadata**: View scene details such as characters, mood, setting, and time.  
- **Storyboard Visualization**: Preview all generated scenes in a responsive grid layout.  
- **Error Handling**: Displays informative alerts for API errors or missing data.  

---

## Tech Stack

- **Frontend**:  
  - React
  - Nextjs
  - TypeScript  
  - Tailwind CSS  
  - Shadcn/ui components (Card, Button, Tabs, Progress, Alert, etc.)  
  - Lucide Icons  

- **Backend API**:  
  - Next.js API routes  
  - **Stability AI** for scene image generation (`STABILITY_API_KEY`)  
  - **Gemini API** for script analysis or advanced AI features (`GEMINI_API_KEY`)  

---

## Installation

1. Clone the repository:

```bash
git clone https://github.com/Kanna-Ruthwik/script2screen-ai.git
cd script2screen-ai
