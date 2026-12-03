# vistula-task-manager-extended

- **Student ID:** 79835
- **Deployed Application:** https://79835-pheps.github.io/vistula-task-manager-extended/
- **Statistics Page:** https://79835-pheps.github.io/vistula-task-manager-extended/statistics.html
- **Info JSON:** https://79835-pheps.github.io/vistula-task-manager-extended/info.json

## Database Structure

- **`categories`**
  - `id` (`BIGINT`, primary key, auto-generated)
  - `name` (`TEXT`, required, unique)
- **`tasks`**
  - `id` (`BIGINT`, primary key, auto-generated)
  - `title` (`TEXT`, required)
  - `description` (`TEXT`, optional)
  - `completed` (`BOOLEAN`, default `false`)
  - `category_id` (`BIGINT`, foreign key referencing `categories.id`)

## Relationship Between Tasks and Categories

`categories` and `tasks` have a **one-to-many (1:N)** relationship. One category can contain many tasks, while each task references at most one category through `tasks.category_id -> categories.id`.

## Example Supabase REST API Requests

- Retrieve all categories: `GET /rest/v1/categories?select=*`
- Create a category: `POST /rest/v1/categories`
- Retrieve tasks with category names: `GET /rest/v1/tasks?select=*,categories(name)`
- Filter tasks by category: `GET /rest/v1/tasks?category_id=eq.1`
- Filter incomplete tasks: `GET /rest/v1/tasks?completed=eq.false`
- Update a task and its category: `PATCH /rest/v1/tasks?id=eq.1`

## Merged Pull Requests

1. Statistics page added to main repository: https://github.com/79835-pheps/vistula-task-manager-extended/pull/1
2. Equivalent contribution in partner repository: https://github.com/phephishongwe15-star/vistula-task-manager-extended/pull/1
