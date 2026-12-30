<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:7F00FF,100:E100FF&height=200&section=header&text=Geni%20AI%20Image%20Studio&fontSize=48&fontColor=ffffff&animation=fadeIn&fontAlignY=38&desc=Turn%20your%20imagination%20into%20images%20with%20AI&descAlignY=58&descSize=18" width="100%" />

<img src="./assets/logo.png" alt="Geni AI Image Studio Logo" width="120" />

<a href="https://github.com/Anuj-789/geni-ai-image-studio">
  <img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=22&pause=1000&color=A855F7&center=true&vCenter=true&width=600&lines=Generate+stunning+AI+images;Secure+login+with+OTP+verification;Fast+React+%2B+Node.js+stack;Built+by+Anuj" alt="Typing SVG" />
</a>

<br/>

[![Live Demo](https://img.shields.io/badge/Live-Demo-7F00FF?style=for-the-badge&logo=vercel&logoColor=white)](https://geni-ai-image-studio.vercel.app)
[![Backend API](https://img.shields.io/badge/API-Render-46E3B7?style=for-the-badge&logo=render&logoColor=white)](https://geni-ai-image-studio-backend.onrender.com/api/health)
[![GitHub Repo](https://img.shields.io/badge/GitHub-Repo-181717?style=for-the-badge&logo=github)](https://github.com/Anuj-789/geni-ai-image-studio)

![React](https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=flat-square&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=flat-square&logo=mongodb&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=flat-square&logo=supabase&logoColor=white)

</div>

---

## About

**Geni AI Image Studio** is a full-stack web app where users sign up, verify their email with an OTP, and generate AI images from text prompts. Generated images are stored in the cloud and shown in the user's gallery.

## Features

- AI image generation from text prompts
- Signup and login with JWT authentication
- Email OTP verification
- Profile photo upload with image compression
- Cloud image storage (Supabase)
- Rate limiting to prevent abuse
- Responsive, modern UI

## Live Links

| Part | Link |
|------|------|
| Frontend (Vercel) | https://geni-ai-image-studio.vercel.app |
| Backend (Render) | https://geni-ai-image-studio-backend.onrender.com |
| Health check | https://geni-ai-image-studio-backend.onrender.com/api/health |

> The backend runs on Render's free plan, so the first request after inactivity can take up to a minute.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React, Vite, React Router |
| Backend | Node.js, Express |
| Database | MongoDB Atlas |
| Storage | Supabase |
| Auth | JWT, Email OTP (SMTP) |
| Deployment | Vercel (frontend), Render (backend) |

## Folder Structure

geni-ai-image-studio/
├── backend/
│ ├── app.js
│ ├── server.js
│ ├── package.json
│ └── .env # not committed
├── frontend/
│ ├── public/
│ ├── src/
│ ├── vercel.json
│ ├── package.json
│ └── .env # not committed
├── assets/
│ └── logo.png
└── README.md
