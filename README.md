# Adult Video Site (Node.js + Firebase Auth)

Simple adult video platform — **100% free** (no paid Firebase services needed).

- ✅ Email/Password + Google Login (Firebase Auth only)
- ✅ 18+ Age Gate
- ✅ Admin Video Upload
- ✅ Video Grid + Player + View Counter
- ✅ **Local storage** for videos & database (no Firestore, no Storage billing)

---

## 👑 Admin Credentials

| Field        | Value               |
|--------------|---------------------|
| **Email**    | `kaushal@gmail.com` |
| **Password** | `1234kaushal`       |

---

## 🚀 Setup (Free)

### 1. Firebase (only Authentication needed)

1. [Firebase Console](https://console.firebase.google.com) → Create project
2. **Authentication** → Sign-in method → Enable **Email/Password** + **Google**
3. **Users** → Add user:
   - Email: `kaushal@gmail.com`
   - Password: `1234kaushal`
4. **Project Settings** → Service accounts → Generate private key  
   → Save as `serviceAccountKey.json` in project root
5. **Project Settings** → Your apps → Add Web app → Copy config

> **Firestore & Storage ki zarurat nahi hai.** Skip them.

### 2. Config

`public/js/config.js` me apna Firebase config daalo.

### 3. Run

```bash
cd adult-video-site
npm install
npm run dev
```

Open http://localhost:3000

Login with:
- **kaushal@gmail.com**
- **1234kaushal**

---

## Notes

- Videos save hote hain `public/uploads/` me
- Video list `data/videos.json` me store hoti hai
- Production me regular backup lo
