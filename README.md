<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:020617,50:0b1e4a,100:1e3a8a&height=230&section=header&text=Geni%20AI%20Image%20Studio&fontSize=46&fontColor=93c5fd&animation=fadeIn&fontAlignY=40&desc=Turn%20your%20imagination%20into%20images%20with%20AI&descAlignY=62&descSize=18&descColor=bfdbfe" width="100%" />

<p align="center">
  <img src="https://wsrv.nl/?url=https://cnxup.com/f/2612/28AiK9su.gif&w=140&h=140&fit=cover&mask=circle&n=-1" alt="Geni AI Image Studio Logo" width="140" height="140" />
</p>

<a href="https://github.com/Anuj-789/geni-ai-image-studio">
  <img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=22&pause=1000&color=60A5FA&center=true&vCenter=true&width=640&lines=Generate+stunning+AI+images;Secure+login+with+OTP+verification;Fast+React+%2B+Node.js+stack;Dark+blue+glass+UI+with+smooth+design" alt="Typing SVG" />
</a>

<br/><br/>

<a href="https://geni-ai-image-studio.vercel.app"><img src="https://img.shields.io/badge/Live_Demo-1e3a8a?style=for-the-badge&logo=vercel&logoColor=white" /></a>
<a href="https://geni-ai-image-studio-backend.onrender.com/api/health"><img src="https://img.shields.io/badge/Backend_API-0b1e4a?style=for-the-badge&logo=render&logoColor=46E3B7" /></a>
<a href="https://github.com/Anuj-789/geni-ai-image-studio"><img src="https://img.shields.io/badge/GitHub_Repo-020617?style=for-the-badge&logo=github&logoColor=white" /></a>

<br/><br/>

<img src="https://img.shields.io/badge/React-020617?style=flat-square&logo=react&logoColor=61DAFB" />
<img src="https://img.shields.io/badge/Vite-020617?style=flat-square&logo=vite&logoColor=60A5FA" />
<img src="https://img.shields.io/badge/Node.js-020617?style=flat-square&logo=nodedotjs&logoColor=339933" />
<img src="https://img.shields.io/badge/Express-020617?style=flat-square&logo=express&logoColor=white" />
<img src="https://img.shields.io/badge/MongoDB-020617?style=flat-square&logo=mongodb&logoColor=47A248" />
<img src="https://img.shields.io/badge/Supabase-020617?style=flat-square&logo=supabase&logoColor=3ECF8E" />

</div>

<img src="https://capsule-render.vercel.app/api?type=rect&color=0:020617,50:0b1e4a,100:1e3a8a&height=2&section=header" width="100%" />

<div align="center">
  <img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=24&pause=1200&color=60A5FA&center=true&vCenter=true&width=500&height=45&lines=%F0%9F%8C%8C+About" alt="About" />
</div>

**Geni AI Image Studio** is a full-stack web app where users sign up, verify their email with an OTP, and generate AI images from text prompts. Generated images are stored in the cloud and shown in the user's gallery.

<div align="center">
  <img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=24&pause=1200&color=60A5FA&center=true&vCenter=true&width=500&height=45&lines=%E2%9C%A8+Features" alt="Features" />
</div>

- AI image generation from text prompts
- Signup and login with JWT authentication
- Email OTP verification
- Profile photo upload with image compression
- Cloud image storage with Supabase
- Rate limiting to prevent abuse
- Responsive dark blue glass UI

<div align="center">
  <img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=24&pause=1200&color=60A5FA&center=true&vCenter=true&width=500&height=45&lines=%F0%9F%94%97+Live+Links" alt="Live Links" />
</div>

| Part | Link |
|------|------|
| Frontend (Vercel) | [https://geni-ai-image-studio.vercel.app](https://geni-ai-image-studio.vercel.app) |
| Backend (Render) | [https://geni-ai-image-studio-backend.onrender.com](https://geni-ai-image-studio-backend.onrender.com) |
| Health check | [https://geni-ai-image-studio-backend.onrender.com/api/health](https://geni-ai-image-studio-backend.onrender.com/api/health) |

> The backend runs on Render's free plan, so the first request after inactivity can take up to a minute.

<div align="center">
  <img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=24&pause=1200&color=60A5FA&center=true&vCenter=true&width=500&height=45&lines=%F0%9F%9B%A0%EF%B8%8F+Tech+Stack" alt="Tech Stack" />
</div>

| Layer | Technology |
|-------|-----------|
| Frontend | React, Vite, React Router |
| Backend | Node.js, Express |
| Database | MongoDB Atlas |
| Storage | Supabase |
| Auth | JWT, Email OTP (SMTP) |
| Deployment | Vercel (frontend), Render (backend) |

<div align="center">
  <img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=24&pause=1200&color=60A5FA&center=true&vCenter=true&width=500&height=45&lines=%F0%9F%93%81+Folder+Structure" alt="Folder Structure" />
</div>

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

<div align="center">
  <img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=24&pause=1200&color=60A5FA&center=true&vCenter=true&width=500&height=45&lines=%F0%9F%9A%80+Run+Locally" alt="Run Locally" />
</div>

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

<div align="center">
  <img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=24&pause=1200&color=60A5FA&center=true&vCenter=true&width=500&height=45&lines=%E2%98%81%EF%B8%8F+Deployment" alt="Deployment" />
</div>

- **Backend:** Render Web Service, root directory `backend`, build `npm install`, start `npm start`.
- **Frontend:** Vercel, root directory `frontend`, env var `VITE_API_URL` set to the Render API URL.
- Set `CLIENT_URL` on Render to the Vercel URL to allow CORS.

<div align="center">
  <img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=24&pause=1200&color=60A5FA&center=true&vCenter=true&width=500&height=45&lines=%F0%9F%91%A4+Author" alt="Author" />

<img src="https://readme-typing-svg.demolab.com?font=Fira+Code&size=20&pause=1200&color=93C5FD&center=true&vCenter=true&width=500&lines=Hi%2C+I'm+Anuj+%F0%9F%91%8B;Full+Stack+Developer;Thanks+for+visiting!" alt="Author typing" />

**Anuj**

<a href="https://github.com/Anuj-789"><img src="https://img.shields.io/badge/GitHub-Anuj--789-020617?style=for-the-badge&logo=github&logoColor=white" /></a>
<a href="https://linkedin.com/in/your-id"><img src="https://img.shields.io/badge/LinkedIn-Connect-0b1e4a?style=for-the-badge&logo=linkedin&logoColor=white" /></a>
<a href="mailto:your-email@example.com"><img src="https://img.shields.io/badge/Email-Contact-1e3a8a?style=for-the-badge&logo=gmail&logoColor=white" /></a>

<br/><br/>

⭐ If you like this project, give it a star!

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:020617,50:0b1e4a,100:1e3a8a&height=110&section=footer" width="100%" />

</div>
