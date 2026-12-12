import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { Task } from '../task';
import { Tasks as TasksService } from '../tasks';

@Component({
  selector: 'app-archive',
  imports: [MatButtonModule, MatIconModule, MatCardModule],
  templateUrl: './archive.html',
  styleUrl: './archive.css',
})
export class Archive {
  tasks: Task[] = [];

  constructor(
    private ts: TasksService
  ) {}

   ngOnInit(): void {
    this.ts.index(true).subscribe({
      next: (data) => {
        this.tasks = data;
      },
      error: (err) => {
        console.error('Failed to load tasks', err);
      }
    });
  }

  deleteTask(task: Task) {
    if (!confirm(`Are you sure you want to delete the task "${task.title}"?`)) {
      return;
    }

    this.ts.delete(task).subscribe(() => {
      this.ngOnInit();
    })
  }
}
