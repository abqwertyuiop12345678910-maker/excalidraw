/**
 * Task Manager App in TypeScript
 * Author: Abhishek S Angadi
 * 
 * Features:
 * - Add, view, update, delete tasks
 * - Mark tasks complete/incomplete
 * - Search and filter
 * - Save/load (simulated file system using JSON)
 * - Uses classes, interfaces, async I/O, and error handling
 */

import * as fs from "fs/promises";

// ---------------------------
// Task Interface
// ---------------------------
interface ITask {
  id: number;
  title: string;
  description: string;
  completed: boolean;
  priority: "low" | "medium" | "high";
  createdAt: Date;
  updatedAt: Date;
}

// ---------------------------
// Custom Error Classes
// ---------------------------
class TaskError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "TaskError";
  }
}

// ---------------------------
// TaskManager Class
// ---------------------------
class TaskManager {
  private tasks: ITask[] = [];
  private dataFile: string;

  constructor(dataFile = "tasks.json") {
    this.dataFile = dataFile;
  }

  // Load tasks from JSON file
  async load(): Promise<void> {
    try {
      const data = await fs.readFile(this.dataFile, "utf8");
      this.tasks = JSON.parse(data).map((t: any) => ({
        ...t,
        createdAt: new Date(t.createdAt),
        updatedAt: new Date(t.updatedAt),
      }));
      console.log(`✅ Loaded ${this.tasks.length} tasks.`);
    } catch {
      console.log("⚠️ No existing task file found. Starting fresh.");
      this.tasks = [];
    }
  }

  // Save tasks to file
  private async save(): Promise<void> {
    await fs.writeFile(this.dataFile, JSON.stringify(this.tasks, null, 2));
  }

  // Add a new task
  async addTask(title: string, description: string, priority: "low" | "medium" | "high" = "medium"): Promise<ITask> {
    if (!title.trim()) throw new TaskError("Title cannot be empty.");

    const newTask: ITask = {
      id: this.tasks.length ? this.tasks[this.tasks.length - 1].id + 1 : 1,
      title,
      description,
      completed: false,
      priority,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.tasks.push(newTask);
    await this.save();
    console.log(`🟢 Task '${title}' added successfully.`);
    return newTask;
  }

  // Update a task
  async updateTask(id: number, updates: Partial<ITask>): Promise<void> {
    const task = this.tasks.find(t => t.id === id);
    if (!task) throw new TaskError(`Task with id ${id} not found.`);

    Object.assign(task, updates, { updatedAt: new Date() });
    await this.save();
    console.log(`🟡 Task '${task.title}' updated.`);
  }

  // Delete a task
  async deleteTask(id: number): Promise<void> {
    const index = this.tasks.findIndex(t => t.id === id);
    if (index === -1) throw new TaskError(`Task with id ${id} not found.`);

    const removed = this.tasks.splice(index, 1)[0];
    await this.save();
    console.log(`🔴 Deleted task '${removed.title}'.`);
  }

  // Mark as complete
  async markComplete(id: number): Promise<void> {
    await this.updateTask(id, { completed: true });
  }

  // Mark as incomplete
  async markIncomplete(id: number): Promise<void> {
    await this.updateTask(id, { completed: false });
  }

  // List all tasks
  listTasks(showAll = true): void {
    console.log("\n=== 📋 TASK LIST ===");
    const list = showAll ? this.tasks : this.tasks.filter(t => !t.completed);

    if (!list.length) {
      console.log("No tasks found.");
      return;
    }

    list.forEach(task => {
      const status = task.completed ? "✅" : "🕓";
      console.log(
        `[${task.id}] ${status} ${task.title} (${task.priority}) — ${task.description} | Updated: ${task.updatedAt.toLocaleString()}`
      );
    });
  }

  // Filter by priority
  filterByPriority(priority: "low" | "medium" | "high"): ITask[] {
    return this.tasks.filter(t => t.priority === priority);
  }

  // Search by keyword
  search(keyword: string): ITask[] {
    const lower = keyword.toLowerCase();
    return this.tasks.filter(
      t =>
        t.title.toLowerCase().includes(lower) ||
        t.description.toLowerCase().includes(lower)
    );
  }
}

// ---------------------------
// Main App Logic
// ---------------------------
async function main() {
  console.log("🚀 Welcome to TypeScript Task Manager!");
  const manager = new TaskManager();

  await manager.load();

  // Sample Data
  await manager.addTask("Learn TypeScript", "Practice daily for 1 hour", "high");
  await manager.addTask("Buy groceries", "Milk, Bread, Eggs", "low");
  await manager.addTask("Finish project", "Complete backend API", "high");

  manager.listTasks();

  console.log("\n🔍 Searching for 'TypeScript':");
  console.table(manager.search("TypeScript"));

  console.log("\n🧩 Filtering by priority = 'high':");
  console.table(manager.filterByPriority("high"));

  console.log("\n✅ Marking task #1 complete...");
  await manager.markComplete(1);

  manager.listTasks();

  console.log("\n🗑️ Deleting task #2...");
  await manager.deleteTask(2);

  manager.listTasks();

  console.log("\n💾 Program finished successfully.");
}

// Run the program
main().catch(err => console.error("❌ Error:", err.message));
