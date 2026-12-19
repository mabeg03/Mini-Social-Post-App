# Mini Social Post App

This is my submission for the 3W Full Stack Internship assignment. It is a small social feed where users can sign up, login, create posts, like posts and comment.

The Social page UI is inspired by the TaskPlanet app screenshots, but the code and styling were written for this project. I used plain CSS, not Material UI or Tailwind.

## Tech used

- Frontend: React.js
- Backend: Node.js + Express
- Database: MongoDB
- Styling: Basic CSS

## Folder structure

```
backend/    Express API
frontend/   React app
```

Only two MongoDB collections are used:

- `users`
- `posts` (likes and comments are stored inside each post)

## How to run locally

You need Node.js installed.

### 1. Start the backend

```
cd backend
npm install
npm start
```

If MongoDB is not installed on the computer, the backend starts a local MongoDB automatically. If you already have MongoDB running, create a `.env` file and set:

```
MONGODB_URI=mongodb://127.0.0.1:27017/socialapp
```

The API runs on `http://localhost:5000`.

### 2. Start the frontend

Open another terminal:

```
cd frontend
npm install
npm run dev
```

Then open `http://localhost:5173`.

## Main features

- Signup and login with email and password
- Create a post with text, image, or both
- Public feed of all posts
- Like and unlike a post
- Comment on a post
- Like and comment counts update on the page without refresh
- Usernames of people who liked or commented are saved
- Search and simple feed filters
- Load more pagination

## Notes

- A post needs either text or an image. Both are not required.
- Click the profile circle on the Social page to logout.
