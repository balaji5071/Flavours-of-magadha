# 🍲 Flavours of Magadha

A modern, high-performance, full-stack web application for an authentic fine-dining & culinary brand inspired by the rich heritage of Magadha cuisine. Built using **Next.js 16**, **React 19**, **TypeScript**, **Tailwind CSS v4**, **Framer Motion**, and **MongoDB**.

---

## ✨ Features

### 🛒 Customer Storefront
* **Royal & Premium Aesthetic**: Glassmorphic UI design, micro-animations with Framer Motion, and rich typography.
* **Interactive Menu & Search**: Real-time dish searching, category filtering, and item count indicators.
* **Customizable Dishes**: Select portion sizes (Half / Full / Custom), variant pricing, spice level preferences, and add-ons.
* **Smart Cart Engine**: Persistent client-side cart powered by **Zustand** with instant quantity controls.
* **Category-Aware Coupon Engine**: Apply promotional coupon codes with category-specific validation and minimum subtotal checks.
* **Interactive Gallery**: Filterable photo gallery showcasing authentic dishes and dining ambience.
* **Fully Responsive**: Optimized for desktop, tablet, and mobile screens.

### 🛡️ Admin Management Portal (`/admin`)
* **Secure Authentication**: Protected dashboard routes utilizing JWT tokens (`jose` / `bcryptjs`) and Next.js Middleware.
* **Dashboard Analytics**: Overview of menu counts, active coupons, gallery items, and quick system stats.
* **Menu Management**: Add, update, delete dishes, toggle dish availability, configure variant pricing, and set spice levels.
* **Coupon Manager**: Create category-restricted or store-wide discount coupons with usage limits and expiration dates.
* **Gallery Manager**: Cloudinary-powered media upload and item management.
* **Store Settings**: Control operational hours, store availability status, contact details, and location map URLs.

---

## 🛠️ Tech Stack

* **Framework**: [Next.js 16 (App Router)](https://nextjs.org/)
* **UI Library**: [React 19](https://react.dev/)
* **Language**: [TypeScript](https://www.typescriptlang.org/)
* **Styling**: [Tailwind CSS v4](https://tailwindcss.com/) & [Framer Motion](https://www.framer.com/motion/)
* **State Management**: [Zustand](https://zustand-demo.pmnd.rs/)
* **Database & ORM**: [MongoDB](https://www.mongodb.com/) with [Mongoose](https://mongoosejs.com/)
* **Authentication**: JWT (`jose`, `jsonwebtoken`, `bcryptjs`)
* **Media Storage**: [Cloudinary](https://cloudinary.com/)
* **Icons**: [Lucide React](https://lucide.dev/)

---

## 🚀 Getting Started

### Prerequisites

* **Node.js** (v18.x or higher)
* **npm**, **yarn**, or **pnpm**
* **MongoDB Connection URI** (MongoDB Atlas or local instance)
* **Cloudinary Account** (for image uploads)

---

### Environment Setup

1. Copy the example environment file to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```

2. Open `.env.local` and configure your credentials:
   ```env
   # Database Configuration
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/
   MONGODB_DB=flavours_of_magadha

   # Authentication Security (JWT)
   JWT_SECRET=your_super_secret_jwt_token_key_here

   # Cloudinary Storage API Credentials
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret

   # Admin Portal Credentials
   ADMIN_EMAIL=admin@example.com
   ADMIN_PASSWORD=your_admin_password_here
   ```

---

### Installation & Local Development

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Database Seeding / Initialization (Optional)**:
   ```bash
   node update_db.js
   ```

3. **Run the development server**:
   ```bash
   npm run dev
   ```

4. **Access the application**:
   * Customer Front-End: `http://localhost:3000`
   * Admin Portal: `http://localhost:3000/admin`

---

## 📜 Scripts

* `npm run dev` - Starts the development server with Turbopack.
* `npm run build` - Builds the application for production deployment.
* `npm run start` - Starts the production server.
* `npm run lint` - Runs ESLint to check for code quality issues.

---

## 📂 Project Structure

```
.
├── app/
│   ├── (website)/         # Customer-facing storefront routes
│   │   ├── page.tsx       # Landing page
│   │   ├── menu/          # Menu page
│   │   ├── cart/          # Cart & Checkout page
│   │   ├── gallery/       # Gallery page
│   │   └── dish/          # Item detail modal/page
│   ├── admin/             # Secure Admin Portal routes
│   │   ├── login/         # Admin Auth
│   │   └── (dashboard)/   # Menu, Coupons, Gallery & Settings management
│   └── api/               # Serverless Next.js API endpoints
├── components/            # Reusable UI components
├── hooks/                 # Custom React hooks
├── lib/                   # Database client & helper functions
├── models/                # Mongoose database schemas
├── providers/             # React Context Providers
├── public/                # Static assets & images
└── utils/                 # Utility functions & helpers
```

---

## 📄 License

This project is proprietary software created for **Flavours of Magadha**. All rights reserved.
