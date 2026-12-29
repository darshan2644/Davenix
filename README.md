# Davenix portfolio (MongoDB, Express, React, Node)
Needs Node 20+ and MongoDB (local or a free Atlas cluster).

1. `npm run setup`
2. Copy `server/.env.example` to `server/.env` and set MONGO_URI
3. Run `npm run server` and `npm run client` in two terminals
4. Open http://localhost:5173

Contact messages are saved in the `messages` collection.
Projects come from the `projects` collection (title, summary, tags, link, color).
While it is empty, the samples in `server/index.js` are shown.
Deploy: `npm run build`, then `npm start` serves the site and API together.
