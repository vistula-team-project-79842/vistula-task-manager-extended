# Vistula Task Manager Extended

A task manager with categories, filters and statistics, made with HTML, CSS, JavaScript and Supabase.

- **Name and surname:** Mehmet Can Arıtürk
- **Student ID:** 79842
- **Application:** https://vistula-team-project-79842.github.io/vistula-task-manager-extended/
- **Statistics page:** https://vistula-team-project-79842.github.io/vistula-task-manager-extended/statistics.html

## Database structure

The SQL code is in [database.sql](database.sql).

**categories**

| Column | Type | Description |
|---|---|---|
| id | BIGINT | Primary key, generated automatically |
| name | TEXT | Category name, required |

**tasks**

| Column | Type | Description |
|---|---|---|
| id | BIGINT | Primary key, generated automatically |
| title | TEXT | Task title, required |
| description | TEXT | Optional description |
| completed | BOOLEAN | `false` by default |
| category_id | BIGINT | Foreign key to `categories.id` |

## Relationship between tasks and categories

It is a one-to-many relationship. Each task belongs to one category, and one category can have many tasks. The `category_id` column in `tasks` stores the `id` of the category.

## REST API examples

Base URL: `https://mdmatlmmbzeiozwhdjke.supabase.co/rest/v1`

Every request needs the `apikey` header with the public key from [config.json](config.json).

| Method | Endpoint | Description |
|---|---|---|
| GET | `/categories?select=*` | Get all categories |
| POST | `/categories` | Create a category, body: `{"name": "Hobby"}` |
| GET | `/tasks?select=*,categories(name)` | Get tasks with category names |
| GET | `/tasks?category_id=eq.1` | Get tasks from one category |
| GET | `/tasks?completed=eq.false` | Get incomplete tasks |
| GET | `/tasks?title=ilike.*exam*` | Search tasks by title |
| PATCH | `/tasks?id=eq.1` | Update a task, body: `{"category_id": 2}` |

## Pull Requests

- [Statistics page in this repository](https://github.com/vistula-team-project-79842/vistula-task-manager-extended/pull/1), made by my partner (79791)
- [Statistics page in my partner's repository](https://github.com/vistula-team-project-79791/vistula-task-manager-extended/pull/1), made by me (79842)
