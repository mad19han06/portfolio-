# Madhan K – Personal Portfolio Website (HTML, CSS, JavaScript)

Personal portfolio for **Madhan K** (UI/UX Designer | Python Developer | Web Developer), built with **HTML**, **CSS**, and **vanilla JavaScript**, backed by **Firebase Authentication** and **Cloud Firestore**.

## Access Model (Owner Control & Read-Only Public Sharing)

- **Owner Control (`madhansudha2009@gmail.com`)**: Click **Owner Login** in the footer (or open `#admin` / `?admin=1`) and sign in with Google (`madhansudha2009@gmail.com`) to add, edit, or delete Profile details, Resume link, About Me, Languages, Interests, Skills, Projects & Concepts, Education entries, and Certificates.
- **Public Read-Only Sharing**: Any visitor opening the shared website sees all saved updates in read-only mode. No edit, add, or delete controls are shown to visitors, and Firestore security rules (`firestore.rules`) reject all unauthenticated or non-owner writes server-side.

## Folder Structure

```text
├── public/
│   ├── assets/aistudio/         # Profile photo asset
│   └── resume/                  # Optional static Madhan_K_Resume.pdf
├── index.html                   # Semantic HTML structure & SEO metadata
├── styles.css                   # Responsive White + Blue light theme
├── script.js                    # Firebase Auth/Firestore sync, public rendering & owner CRUD
├── firestore.rules              # Hardened Firestore security rules (owner-only writes)
├── firebase-blueprint.json      # Firestore collection schema blueprint
├── firebase-applet-config.json  # Firebase project configuration
└── README.md
```

## How to Run Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Updating Content as Owner

1. Scroll to the footer and click **Owner Login**.
2. Sign in with **madhansudha2009@gmail.com** via Google Sign-In.
3. Click **Save Defaults to Cloud** (first time) if prompted, then use **Edit Profile & Resume** or the **+ Add / Edit / Delete** buttons directly on any section.
4. Click **Sign Out** when finished to preview the exact read-only visitor experience.

## Enabling Contact Form Email Delivery

By default, the contact form validates every field and provides a pre-filled **Open in Email Client** (`mailto:`) link. To enable direct form submission, set `FORMSPREE_ENDPOINT` near the top of `script.js`.

## Build & Deploy

```bash
npm run build
```

Deploy the generated `dist/` folder to Firebase Hosting, Vercel, Netlify, or Cloudflare Pages.
