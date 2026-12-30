<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:0f0c29,50:302b63,100:24243e&height=220&section=header&text=Geni%20AI%20Image%20Studio&fontSize=46&fontColor=c4b5fd&animation=fadeIn&fontAlignY=40&desc=Turn%20your%20imagination%20into%20images%20with%20AI&descAlignY=60&descSize=18&descColor=a5b4fc" width="100%" />

<img src="https://cnxup.com/f/2612/HjttNtRn.png" alt="Geni AI Image Studio Logo" width="130" />

<a href="https://github.com/Anuj-789/geni-ai-image-studio">
  <img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=22&pause=1000&color=A78BFA&center=true&vCenter=true&width=620&lines=Generate+stunning+AI+images;Secure+login+with+OTP+verification;Fast+React+%2B+Node.js+stack;Dark+glass+UI+with+smooth+design" alt="Typing SVG" />
</a>

<br/><br/>

<a href="https://geni-ai-image-studio.vercel.app"><img src="https://img.shields.io/badge/Live_Demo-302b63?style=for-the-badge&logo=vercel&logoColor=white" /></a>
<a href="https://geni-ai-image-studio-backend.onrender.com/api/health"><img src="https://img.shields.io/badge/Backend_API-24243e?style=for-the-badge&logo=render&logoColor=46E3B7" /></a>
<a href="https://github.com/Anuj-789/geni-ai-image-studio"><img src="https://img.shields.io/badge/GitHub_Repo-0f0c29?style=for-the-badge&logo=github&logoColor=white" /></a>
<br/>
<img src="https://img.shields.io/badge/React-0f0c29?style=flat-square&logo=react&logoColor=61DAFB" />
<img src="https://img.shields.io/badge/Vite-0f0c29?style=flat-square&logo=vite&logoColor=A78BFA" />
<img src="https://img.shields.io/badge/Node.js-0f0c29?style=flat-square&logo=nodedotjs&logoColor=339933" />
<img src="https://img.shields.io/badge/Express-0f0c29?style=flat-square&logo=express&logoColor=white" />
<img src="https://img.shields.io/badge/MongoDB-0f0c29?style=flat-square&logo=mongodb&logoColor=47A248" />
<img src="https://img.shields.io/badge/Supabase-0f0c29?style=flat-square&logo=supabase&logoColor=3ECF8E" />

</div>

<img src="https://capsule-render.vercel.app/api?type=rect&color=0:0f0c29,50:302b63,100:24243e&height=2&section=header" width="100%" />

## 🌌 About

**Geni AI Image Studio** is a full-stack web app where users sign up, verify their email with an OTP, and generate AI images from text prompts. Generated images are stored in the cloud and shown in the user's gallery.

## ✨ Features

- AI image generation from text prompts
- Signup and login with JWT authentication
- Email OTP verification
- Profile photo upload with image compression
- Cloud image storage with Supabase
- Rate limiting to prevent abuse
- Responsive dark glass UI

## 🔗 Live Links

| Part | Link |
|------|------|
| Frontend (Vercel) | https://geni-ai-image-studio.vercel.app |
| Backend (Render) | https://geni-ai-image-studio-backend.onrender.com |
| Health check | https://geni-ai-image-studio-backend.onrender.com/api/health |

> The backend runs on Render's free plan, so the first request after inactivity can take up to a minute.

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React, Vite, React Router |
| Backend | Node.js, Express |
| Database | MongoDB Atlas |
| Storage | Supabase |
| Auth | JWT, Email OTP (SMTP) |
| Deployment | Vercel (frontend), Render (backend) |

## 📁 Folder Structure

<pre>
geni-ai-image-studio/
├── backend/
│   ├── app.js
│   ├── server.js
│   ├── package.json
│   └── .env              (not committed)
├── frontend/
│   ├── public/
│   ├── src/
│   ├── vercel.json
│   ├── package.json
│   └── .env              (not committed)
└── README.md
</pre>

## 🚀 Run Locally

**1. Clone the repo**

<pre>
git clone https://github.com/Anuj-789/geni-ai-image-studio.git
cd geni-ai-image-studio
</pre>

**2. Backend setup**

<pre>
cd backend
npm install
</pre>

Create `backend/.env` with these values:

<pre>
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email
SMTP_PASS=your_app_password
SUPABASE_URL=your_supabase_url
SUPABASE_KEY=your_supabase_key
GEMINI_API_KEY=your_key
</pre>

Start the server:

<pre>
npm run dev
</pre>

**3. Frontend setup**

<pre>
cd frontend
npm install
</pre>

Create `frontend/.env`:

<pre>
VITE_API_URL=http://localhost:5000/api
</pre>

Start the app:

<pre>
npm run dev
</pre>

Open http://localhost:5173

## ☁️ Deployment

- **Backend:** Render Web Service, root directory `backend`, build `npm install`, start `npm start`.
- **Frontend:** Vercel, root directory `frontend`, env var `VITE_API_URL` set to the Render API URL.
- Set `CLIENT_URL` on Render to the Vercel URL to allow CORS.

## 👤 Author

<div align="center">

<img src="https://readme-typing-svg.demolab.com?font=Fira+Code&size=20&pause=1200&color=A78BFA&center=true&vCenter=true&width=500&lines=Hi%2C+I'm+Anuj+%F0%9F%91%8B;Full+Stack+Developer;Thanks+for+visiting!" alt="Author typing" />

**Anuj**

<a href="https://github.com/Anuj-789"><img src="https://img.shields.io/badge/GitHub-Anuj--789-0f0c29?style=for-the-badge&logo=github&logoColor=white" /></a>
<a href="https://linkedin.com/in/your-id"><img src="https://img.shields.io/badge/LinkedIn-Connect-302b63?style=for-the-badge&logo=linkedin&logoColor=white" /></a>
<a href="mailto:your-email@example.com"><img src="https://img.shields.io/badge/Email-Contact-24243e?style=for-the-badge&logo=gmail&logoColor=white" /></a>

<br/><br/>

⭐ If you like this project, give it a star!

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:0f0c29,50:302b63,100:24243e&height=110&section=footer" width="100%" />

</div>
