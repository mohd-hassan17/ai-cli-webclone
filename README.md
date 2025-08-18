🧠 AI Agent – Website Cloner

A simple **AI-powered CLI tool** that attempts to clone a given website locally.  
It downloads the HTML, CSS, JavaScript, and images into a structured folder so you can open the site offline.

📂 Project structure

.
ai-cli-webclone/
├── src/
│   ├── index.js           # CLI entry point (uses Commander)
│   ├── clone.js           # Main cloneWebsite function
│   └── aiCleaner.js       # Optional AI HTML cleaner
├── package.json           # Node.js project file
├── package-lock.json      # Dependency lock file
├── README.md              # Project documentation (with disclaimer & demo)
└── output/           # Example output folder (created after running CLI)
    ├── index.html         # Cloned HTML file
    ├── style.css          # Combined CSS
    ├── script.js          # Combined JS
    └── assets/            # Folder for images and other assets
        ├── css/           # Additional CSS files if needed
        ├── js/            # Additional JS files if needed
        └── img/           # Downloaded images

  
⚠️ Note

This is **not a fully working / proper website cloner**.  
It has **some errors and missing parts** — for example:
- It does not clone 100% of websites (especially modern ones like React/Next.js apps).
- Some CSS/JS files may not load properly.
- External resources (fonts, APIs, dynamic content) are not always downloaded.


## 📺 Demo Video
[Watch on YouTube](https://www.youtube.com/watch?v=afQITJ0GRM4)
