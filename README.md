# 🌟 Ewan Schwaller's Portfolio Website

[![Deploy Status](https://img.shields.io/badge/Deploy-GitHub%20Pages-success?style=flat-square&logo=github)](https://shuigami.github.io/)
[![React](https://img.shields.io/badge/React-19.1.0-blue?style=flat-square&logo=react)](https://reactjs.org/)
[![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)](LICENSE)

> 🚀 A modern, responsive portfolio website built with React showcasing my journey as a Software Engineering student at EPITA

## 🎯 Overview

Welcome to my personal portfolio website! This project represents my skills, projects, and experiences as a passionate software engineering student. The website features a clean, modern design with smooth animations and mobile responsiveness.

**🌐 Live Demo:** [shuigami.github.io](https://shuigami.github.io/)

## ✨ Features

- 🎨 **Modern Design** - Clean, professional UI with smooth animations
- 🔮 **Ray-traced Scene** - One sphere per project, with a light visitors can drag
- 🌓 **Two Color Themes** - Light and Dark, using a persistent navigation toggle
- 📱 **Fully Responsive** - Optimized for all devices and screen sizes
- 🌊 **Smooth Scrolling** - Seamless navigation between sections
- 🎯 **Interactive Elements** - Hover effects and dynamic content
- 🚀 **Fast Performance** - Optimized build with React
- 🛠️ **Skills in Practice** - Animated skill cards linked to public projects and professional experience
- 💼 **Project Showcase** - Detailed project cards with live demos
- 📝 **Experience Timeline** - Professional experience in chronological order
- 📧 **Contact** - Email with a copy button, and profile links

## 🛠️ Tech Stack

The initial theme follows the browser preference. A visitor's choice is saved in
`localStorage` (`portfolio-theme`), synchronized across tabs and applied before
React starts through `public/theme-init.js`. Palette tokens live on the document
root in `src/App.css`; the floor of the opening scene follows the same theme.

The opening scene is drawn by `src/raytracer.js`, a small CPU raytracer (spheres,
reflective floor, hard shadows, one movable light). It draws a coarse frame at
once, then refines it. The spheres fall into place on load and hop when selected
(`src/motion.js`); all motion is off when the visitor asks for reduced motion.
`public/CNAME` keeps the custom domain attached on deployment. Each featured project needs one sphere in
`src/sceneData.js`, keyed by its id in `src/projectData.js`.

- **Frontend:** React 19.1.0 ⚛️
- **Styling:** CSS3 with modern features 🎨
- **Testing:** Jest & React Testing Library 🧪
- **Deployment:** GitHub Pages 🚀
- **Build Tool:** React Scripts 📦

## 🎪 Sections

1. **🔮 Scene** - Introduction, with one sphere per project
2. **🚀 Work** - Images and case study of the selected project
3. **⚡ Skills** - Six domains of practice, linked to concrete examples
4. **🎓 Path** - Profile, experience and education
5. **📦 GitHub** - Public repositories, loaded from the GitHub API
6. **📞 Contact** - Ways to reach out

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
├── App.js          # Page structure, introduction and contact
├── Scene.js        # Opening scene and its controls
├── raytracer.js    # Scene rendering
├── Work.js         # Selected project
├── *Data.js        # Projects, skills, path and spheres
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
- 🌐 Website: [shuigami.github.io](https://shuigami.github.io/)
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
