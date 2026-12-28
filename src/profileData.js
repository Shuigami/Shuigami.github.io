// Based on public project source code/READMEs and public/cv.pdf.
// relatedProjects maps each area to PROJECTS ids ("adp" = Groupe ADP experience)
// for the skills section; examples add public repositories that have no island.
// `craft` is one of the CRAFTS ids of projectData.js.
// Source references and the user's degree-status update are in PROFILE_SOURCES.md.
export const CRAFT_INTROS = [
  { id: "ai", title: "AI and machine learning", text: "I train, evaluate and serve models: multimodal search, ranking, reinforcement learning, RAG and agents.", technologies: ["PyTorch", "TensorFlow", "Hugging Face", "scikit-learn", "XGBoost", "ONNX", "Qdrant"] },
  { id: "3d", title: "3D and rendering", text: "I write the pipeline, not just the scene: rasterization, ray tracing, shadow maps, shaders, terrain.", technologies: ["C++", "OpenGL 4.5", "GLSL", "Three.js", "WebAssembly", "COLMAP", "ITK", "VTK"] },
  { id: "software", title: "Software, up to production", text: "I design the database, build the interface, automate the deployment and keep it running on my server.", technologies: ["Python", "TypeScript", "C#", "FastAPI", "ASP.NET Core", "SvelteKit", "Next.js", "PostgreSQL", "Docker"] },
];

export const SKILL_AREAS = [
  {
    id: "ai", craft: "ai", title: "Machine learning & generative AI",
    relatedProjects: ["sareer", "frameseek", "raceforesight", "soccer"],
    description: "Predictive modelling, DCGAN image generation, LSTM melodies and integration of pretrained music models.",
    technologies: ["Python", "PyTorch", "TensorFlow / Keras", "scikit-learn", "XGBoost", "Transformers"],
    examples: [
      { label: "DCGAN", href: "https://github.com/Shuigami/DCGAN" },
      { label: "NeuralComposer", href: "https://github.com/Shuigami/NeuralComposer" },
    ],
  },
  {
    id: "vision", craft: "3d", title: "Computer vision & 3D imaging",
    relatedProjects: ["formascale", "vitk", "ocr"],
    description: "Image preprocessing and digit recognition, medical-image segmentation and registration, and experiments in photo-based 3D reconstruction.",
    technologies: ["C", "Python", "NumPy", "OpenCV", "ITK", "VTK", "COLMAP / pycolmap"],
    examples: [],
  },
  {
    id: "graphics", craft: "3d", title: "Computer graphics & rendering",
    relatedProjects: ["rasterizer", "raytracer", "landscapes", "sareer"],
    description: "Ray tracing, software rasterization, lighting and shaders, with procedural terrain generation and interactive cameras.",
    technologies: ["C/C++", "OpenGL", "GLSL", "SDL2", "CMake"],
    examples: [],
  },
  {
    id: "web", craft: "software", title: "Full-stack development & APIs",
    relatedProjects: ["vulu", "nextround", "raceforesight", "videoflow", "adp"],
    description: "Internal monitoring tools at Groupe ADP and project interfaces connecting web frontends, REST APIs and application data.",
    technologies: ["C#", "Blazor", "ASP.NET Core", "Entity Framework", "React", "Next.js", "SvelteKit", "TypeScript", "FastAPI", "PostgreSQL"],
    examples: [
      { label: "This portfolio", href: "https://github.com/Shuigami/Shuigami.github.io" },
    ],
  },
  {
    id: "media", craft: "software", title: "Cloud & media pipelines",
    relatedProjects: ["videoflow"],
    description: "Event-driven video processing, transcoding and live job updates, plus speech transcription and translated subtitle generation.",
    technologies: ["AWS Lambda", "S3", "DynamoDB", "EventBridge", "AWS SAM", "FFmpeg", "Whisper", "MarianMT"],
    examples: [
      { label: "Subtitle Translator AI", href: "https://github.com/Shuigami/subtitle-translator-ai" },
    ],
  },
  {
    id: "data", craft: "ai", title: "Data analysis & automation",
    relatedProjects: ["raceforesight", "adp"],
    description: "Business dashboards and KPIs at Groupe ADP, race-data preparation and Python workflows for vocabulary audio and Anki cards.",
    technologies: ["Python", "pandas", "SQL", "Power BI", "Excel", "Azure"],
    examples: [
      { label: "Anki vocabulary tools", href: "https://github.com/Shuigami/Anki-HTSK-Voc-Downloader" },
    ],
  },
];

export const DEVELOPMENT_TOOLKIT = ["Git", "Unix / Linux", "Docker", "uv", "Vim", "Java", "JavaScript", "Blender"];
