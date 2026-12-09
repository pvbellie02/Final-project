# Quote Journal

**Live app:** https://final-project-rago.onrender.com/

Quote Journal is a small full-stack web app where you can save quotes you like, add your own notes, sort them into categories, and star your favorites. You can grab a random quote from an outside API or type in your own. It's meant for anyone who likes keeping a running list of quotes (students, writers, people who journal).

## Features

- Register, log in, and log out (passwords are hashed with bcrypt, sessions use a cookie)
- Add, view, edit, and delete your own quotes (full CRUD on PostgreSQL)
- Pull a random quote from an external API to fill in the form
- Categories, a favorites star, and a search bar that all hit the backend with query parameters
- Edit modal built with the native `<dialog>` element
- Responsive layout with labels, semantic HTML, and aria attributes for screen readers

## Tech Stack

| Part | What I used |
|---|---|
| Backend | Node.js + Express (routes / controllers / models) |
| Frontend | Vanilla JavaScript, HTML, CSS (static pages + `fetch`) |
| Database | PostgreSQL on Neon |
| External API | ZenQuotes, with DummyJSON as a backup |
| Auth | `express-session` + `bcryptjs` |
| Deployment | Render (web service) |

## Project Structure

```
├── server.js            # app setup, middleware, error handling
├── db.js                # Postgres connection pool
├── schema.sql           # tables (runs on server start)
├── routes/index.js      # all API routes
├── controllers/         # request handling + validation
├── models/              # SQL queries
├── middleware/auth.js   # blocks requests if not logged in
└── public/              # index.html + app.js (frontend)
```

## API Routes

| Method | Route | Description | Success |
|---|---|---|---|
| POST | `/api/auth/register` | Create account | 201 |
| POST | `/api/auth/login` | Log in | 200 |
| POST | `/api/auth/logout` | Log out | 200 |
| GET | `/api/entries` | List my quotes (supports `?q=`, `?tag=`, `?favorites=true`) | 200 |
| POST | `/api/entries` | Add a quote | 201 |
| PUT | `/api/entries/:id` | Edit a quote (text, author, note, category, favorite) | 200 |
| DELETE | `/api/entries/:id` | Delete a quote | 204 |
| GET | `/api/external/quote` | Random quote from the external API | 200 |

Error responses are JSON like `{ "error": "message" }` with 400 (bad input), 401 (not logged in), 404 (not found), 409 (username taken), 502 (external API down), or 500 (server error).

## Database

Two tables, created automatically from `schema.sql` when the server starts:

- `users (id, username, password_hash)`
- `entries (id, user_id, text, author, note, tag, favorite, created_at)`, where `user_id` references `users` and deletes cascade

## Setup Instructions

1. Clone the repo and install packages:
   ```bash
   git clone 
   npm install
   ```
2. Make a free PostgreSQL database (I used [Neon](https://neon.tech)) and copy its connection string.
3. Create a `.env` file in the project root:
   ```
   DATABASE_URL=your-postgres-connection-string
   SESSION_SECRET=any-long-random-string
   ```
4. Start the server:
   ```bash
   npm start
   ```
5. Open http://localhost:3000, register an account, and try it out.

### Deploying (Render)

1. Push the repo to GitHub.
2. On Render, create a new **Web Service** from the repo (build command `npm install`, start command `npm start`).
3. Add the environment variables `DATABASE_URL`, `SESSION_SECRET`, and `NODE_ENV=production`.

## Reflection

### Design Choices

I used Express with a routes / controllers / models split so each file has one job. Routes only list the URLs, controllers check the input and pick the status code, and models are the only place that has SQL. That made it easy to find stuff when something broke.

For the frontend I went with vanilla JavaScript and `fetch` instead of React. The app is basically one page, so I didn't think a framework was worth the setup, and it let me really see how the requests and responses work. I chose PostgreSQL because the data is relational (each quote belongs to a user), and the `ON DELETE CASCADE` foreign key keeps things clean. The external API call goes through my own backend route instead of straight from the browser, which lets me handle errors in one place and swap sources without touching the frontend.

### Challenges

- **Database SSL error.** The first time I ran the server against my hosted database it crashed with `SSL/TLS required`. My connection code only turned SSL on in production, so local runs failed. I fixed it by always enabling SSL in `db.js`.
- **Edit only saved the note.** My first PUT route only updated the note, so changing the quote text or author just said "Updated" and nothing changed. I rewrote the route and the SQL query to update all the fields, and then built the edit modal so all of them can actually be changed.
- **Random quotes sometimes didn't show up.** The free ZenQuotes API rate limits you, and when that happens it sends back a "too many requests" message as if it were a quote. I added a check for that and a fallback to DummyJSON, plus a timeout and a 502 error if both are down.

### Learning Outcomes

I learned how a full request travels through an app: the browser's `fetch`, the route, the auth middleware, the controller, the SQL query, and back as JSON with the right status code. I got a lot more comfortable with HTTP status codes and with testing in the browser's Network tab. I also learned that deploying has its own problems (environment variables, SSL, cookies behind a proxy, free-tier sleeping) that you don't see until the app is live, so deploying early is a good idea.

### Future Work

- Store sessions in Postgres instead of memory so users don't get logged out when the server restarts
- Add rate limiting on the login route and better password rules
- Let users create their own categories instead of a fixed list
- Pagination for long lists, and the option to share a favorite quote
- Automated tests for the API routes
