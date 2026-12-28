# 🌟 Ewan Schwaller's Portfolio Website

[![Deploy Status](https://img.shields.io/badge/Deploy-GitHub%20Pages-success?style=flat-square&logo=github)](https://shuigami.github.io/)
[![React](https://img.shields.io/badge/React-19.1.0-blue?style=flat-square&logo=react)](https://reactjs.org/)
[![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)](LICENSE)

> 🚀 A modern, responsive portfolio website built with React showcasing my journey as a Software Engineering student at EPITA

## 🎯 Overview

Welcome to my personal portfolio website! This project represents my skills, projects, and experiences as a passionate software engineering student. The website features a clean, modern design with smooth animations and mobile responsiveness.

**🌐 Live Demo:** [shuii.net](https://shuii.net/)

## ✨ Features

- 🎨 **Modern Design** - Clean, professional UI with smooth animations
- 🏝️ **Playable 3D Archipelago** - One island per project, with a boat, demos and a guided tour
- 🌓 **Day and Night** - A slider moves the sun over the map
- 📱 **Fully Responsive** - Optimized for all devices and screen sizes
- 🌊 **Smooth Scrolling** - Seamless navigation between sections
- 🎯 **Interactive Elements** - Hover effects and dynamic content
- 🚀 **Fast Performance** - Optimized build with React
- 🛠️ **Skills in Practice** - Animated skill cards linked to public projects and professional experience
- 💼 **Project Showcase** - Detailed project cards with live demos
- 📝 **Experience Timeline** - Professional experience in chronological order
- 📧 **Contact** - Email with a copy button, and profile links

## 🛠️ Tech Stack

The opening map lives in `src/world` (Three.js) and is loaded on demand by
`src/Archipelago.js`; `public/world/poster.jpg` stands in until then, and stays when
WebGL is missing. `src/demos.js` holds the demo of each island and the guided tour.

The map draws only while it is on screen and the tab is in front. On a slow device
`src/world/quality.js` lowers the resolution, then the shadows, then the points of
FormaScale. Add `?fps` to the address (`shuii.net/?fps`) to read the speed. With
reduced motion there is no tour and nothing moves unless the visitor asks for it.

On its island, Sareer really flies: `src/world/flight` runs MuJoCo and the trained
policy in a Web Worker, downloaded on landing. Every start and build first copies MuJoCo
from `node_modules` to `public/mujoco`. When the model or the policy changes in the Sareer
repository, bring it here with `node scripts/sync-sareer.mjs ../Sareer`, then run the
tests: they compare our flight with a reference flight computed in Python (Node 22.7+).

`src/projectData.js` is the single source for the islands, the list and the case
studies. A new island also needs its place in `src/world/places.js`. Each island has
an address, such as `shuii.net/#/sareer` (`src/useIsland.js`), and Back leads to the map.

`public/CNAME` keeps the custom domain attached on deployment. The CVs in `public/cv`
are exported from Canva; `public/cv.pdf` is the French AI one, kept for older links. The cinema stills come from Tears of Steel and Sintel,
© Blender Foundation, CC BY 3.0.

- **Frontend:** React 19.1.0 ⚛️
- **Styling:** CSS3 with modern features 🎨
- **Testing:** Jest & React Testing Library 🧪
- **Deployment:** GitHub Pages 🚀
- **Build Tool:** React Scripts 📦

## 🎪 Sections

1. **🏝️ Map** - Introduction, with one island per project
2. **🚀 List** - The same projects as a list, with unfolding case studies
3. **📦 GitHub** - Public repositories, loaded from the GitHub API
4. **⚡ Skills** - Three crafts, linked to their islands and concrete examples
5. **🎓 Path** - Internships and education
6. **📞 Contact** - Email, CVs by role, and profile links

## 🚀 Getting Started

### Prerequisites

- Node.js (v16 or higher) 📋
- npm or yarn package manager 📦

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/Shuigami/Shuigami.github.io.git
   cd Shuigami.github.io
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm start
   ```

4. **Open your browser**
   Navigate to `http://localhost:3000` 🌐

## 📜 Available Scripts

- `npm start` 🏃‍♂️ - Runs the app in development mode
- `npm test` 🧪 - Launches the test runner
- `npm run build` 🏗️ - Builds the app for production
- `npm run deploy` 🚀 - Deploys to GitHub Pages

## 🎨 Customization

### Updating Personal Information

1. **Personal Details:** Edit the content in `src/App.js`
2. **Profile Image:** Replace `public/me.jpg` with your photo
3. **CV/Resume:** Replace `public/cv.pdf` with your resume
4. **Project Images:** Add your project screenshots to `public/`

### Styling

- **Colors:** Modify CSS variables in `src/App.css`
- **Fonts:** Update the font link in `public/index.html`
- **Layout:** Adjust component styles in `src/App.css`

## 📁 Project Structure

```
src/
├── App.js          # Page structure
├── Archipelago.js  # Opening map, its controls and the guided tour
├── IslandPanel.js  # Card and demo of an island
├── world/          # The 3D world (Three.js)
├── ProjectList.js  # Projects as a list
├── Work.js         # Case study
├── *Data.js        # Projects and islands, skills, path
├── App.css         # Styling for all components
├── App.test.js     # Component tests
├── index.js        # React entry point
├── index.css       # Global styles
└── ...

public/
├── index.html      # HTML template
├── me.jpg          # Profile image
├── cv.pdf          # Resume/CV
├── *.png           # Project images
└── ...
```

## 🚀 Deployment

This portfolio is automatically deployed to GitHub Pages using the `gh-pages` package.

### Manual Deployment

```bash
npm run deploy
```

### Automatic Deployment

Push changes to the `main` branch, and GitHub Actions will handle the deployment.

## 🎯 Performance

- ⚡ **Fast Loading** - Optimized React build
- 🎨 **Smooth Animations** - CSS transitions and transforms
- 📱 **Mobile First** - Responsive design principles
- 🔧 **SEO Friendly** - Meta tags and semantic HTML

## 🤝 Contributing

Feel free to contribute to this project! Here's how:

1. Fork the repository 🍴
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request 🎉

## 📧 Contact

**Ewan Schwaller**
- 🌐 Website: [shuii.net](https://shuii.net/)
- 📧 Email: [Contact form on website](https://shuigami.github.io/#contact)
- 🎓 Student at EPITA

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🙏 Acknowledgments

- React team for the amazing framework ⚛️
- GitHub Pages for free hosting 🏠
- Open source community for inspiration 💡

---

⭐ **If you like this project, please give it a star!** ⭐

*Made with ❤️ by Ewan Schwaller*
