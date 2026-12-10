-- Post feedback votes (functions/api/feedback.ts). Only the post, the vote and the day.
CREATE TABLE votes (
	id INTEGER PRIMARY KEY,
	post TEXT NOT NULL,
	vote TEXT NOT NULL CHECK (vote IN ('up', 'down')),
	day TEXT NOT NULL DEFAULT (date('now'))
);
