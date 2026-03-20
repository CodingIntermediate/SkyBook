# ✈️ SkyBook – Premium Airline Booking Platform

SkyBook is a professional, full-stack airline booking application built with **React**, **Firebase**, and the **Duffel Flight API**. It features real-time flight search, smart hotel/car recommendations, and a complete admin dashboard.

---

## 🚀 Quick Start (Docker)

The fastest way to get started is using Docker. This ensures your environment matches our production-ready setup.

1.  **Clone the Repository**:
    ```bash
    git clone <your-repo-url>
    cd Airlines
    ```

2.  **Set Up Environment**:
    Copy `.env.example` to `.env` and add your Firebase & Duffel keys.
    ```bash
    cp .env.example .env
    ```

3.  **Launch the App**:
    ```bash
    docker-compose up
    ```
    The app will be available at `http://localhost:5173`.

---

## 🛠️ Manual Setup (Without Docker)

1.  **Install Dependencies**:
    ```bash
    npm install
    cd functions && npm install && cd ..
    ```

2.  **Configure Firebase**:
    - Create a project at [Firebase Console](https://console.firebase.google.com/).
    - Enable **Auth** (Email + Google), **Firestore** (Production), and **Storage**.
    - Install Firebase CLI: `npm install -g firebase-tools`.
    - Login: `firebase login`.

3.  **Run Locally**:
    ```bash
    npm run dev
    ```

---

## 🧠 Core Features

-   **Real-Time Flight Search**: Powered by Duffel API with a secure Cloud Function backend.
-   **Smart Recommendations**: Automatic hotel and car rental suggestions for round-trips > 1 day.
-   **Bundled Booking**: Seamlessly book flight + hotel + car in a single transaction.
-   **Admin Dashboard**: Manage flights, view all bookings, and update system status.
-   **Real-Time Notifications**: In-app alerts for booking confirmations.

---

## 🛡️ Security & Rules

-   **Firestore Rules**: Role-based access control (RBAC). Only owners can see their bookings/profile.
-   **Secrets**: API keys (Duffel) are stored in **Firebase Secrets** to protect them from exposure.

---

## 📦 Tech Stack

-   **Frontend**: React (Vite), Tailwind-like CSS, Lucide Icons, React Hook Form.
-   **Backend**: Firebase (Auth, Firestore, Functions, Hosting).
-   **APIs**: Duffel (Flights).
-   **DevOps**: Docker, Nginx.

---

## 🔑 Deployment

To deploy the entire project to Firebase:
```bash
npm run build
firebase deploy
```

Happy Coding! ✈️🌍
