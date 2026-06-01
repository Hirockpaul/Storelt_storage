# Storage Management Solution

A modern file storage and management platform built with Next.js and Appwrite, enabling users to securely organize, manage, and access files through an intuitive web interface.

## Features

* Secure user authentication
* File upload, download, and management
* Folder creation and organization
* Nested folder navigation
* Favorites management
* Trash and file recovery
* Storage usage analytics
* Responsive and accessible user interface

## Tech Stack

* **Frontend:** Next.js, React, TypeScript
* **Styling:** Tailwind CSS
* **Backend Services:** Appwrite
* **UI Components:** Radix UI
* **Charts & Analytics:** Recharts

## Prerequisites

Before getting started, ensure you have:

* Node.js 18 or later
* npm or yarn
* An Appwrite Cloud or self-hosted instance

## Environment Variables

Create a `.env.local` file in the project root and configure the following variables:

```env
NEXT_PUBLIC_APPWRITE_ENDPOINT=
NEXT_PUBLIC_APPWRITE_PROJECT=
NEXT_PUBLIC_APPWRITE_DATABASE=
NEXT_PUBLIC_APPWRITE_USERS_COLLECTION=
NEXT_PUBLIC_APPWRITE_FILES_COLLECTION=
NEXT_PUBLIC_APPWRITE_FOLDERS_COLLECTION=
NEXT_PUBLIC_APPWRITE_BUCKET=
NEXT_APPWRITE_KEY=
```

### Example

```env
NEXT_PUBLIC_APPWRITE_ENDPOINT=https://cloud.appwrite.io/v1
NEXT_PUBLIC_APPWRITE_PROJECT=your_project_id
NEXT_PUBLIC_APPWRITE_DATABASE=your_database_id
NEXT_PUBLIC_APPWRITE_USERS_COLLECTION=users_collection_id
NEXT_PUBLIC_APPWRITE_FILES_COLLECTION=files_collection_id
NEXT_PUBLIC_APPWRITE_FOLDERS_COLLECTION=folders_collection_id
NEXT_PUBLIC_APPWRITE_BUCKET=storage_bucket_id
NEXT_APPWRITE_KEY=your_server_api_key
```

> **Note:** Never expose server-side API keys to the client or commit them to source control.

## Installation

Clone the repository and install dependencies:

```bash
git clone <repository-url>
cd <project-name>
npm install
```

## Running the Application

Start the development server:

```bash
npm run dev
```

Open your browser and navigate to:

```text
http://localhost:3000
```

## Available Scripts

| Command         | Description              |
| --------------- | ------------------------ |
| `npm run dev`   | Start development server |
| `npm run build` | Create production build  |
| `npm run start` | Start production server  |
| `npm run lint`  | Run ESLint checks        |

## Appwrite Configuration

1. Create an Appwrite project.
2. Configure the required database collections.
3. Create a storage bucket for file uploads.
4. Update the environment variables with your project credentials.
5. Configure CORS and authorized domains for your application.

## Project Structure

```text
app/
├── components/
├── lib/
│   ├── actions/
│   └── appwrite/
├── public/
└── types/
```

## License

This project is intended for educational and development purposes. Add an appropriate license before public distribution.
