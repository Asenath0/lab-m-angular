import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { forkJoin, Observable } from 'rxjs';
import { Task } from '../task';
import { Tasks as TasksService } from '../tasks';

@Component({
  selector: 'app-tasks',
  imports: [
    FormsModule,
    MatButtonModule,
    MatCheckboxModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatCardModule
  ],
  templateUrl: './tasks.html',
  styleUrl: './tasks.css',
})
export class Tasks {
  tasks: Task[] = [];
  newTask: Task = {};
  isProcessing: boolean = false;

  constructor(
    private ts: TasksService
  ) {}

   ngOnInit(): void {
    this.ts.index().subscribe({
      next: (data) => {
        this.tasks = data;
      },
      error: (err) => {
        console.error('Failed to load tasks', err);
      }
    });
  }

  canAddTask(): boolean {
    return !this.isProcessing && !!this.newTask.title?.trim();
  }

  canArchiveCompleted(): boolean {
    return !this.isProcessing && this.tasks.some(task => task.completed);
  }

  addTask() {
    if (!this.canAddTask()) {
      return;
    }

    this.newTask.completed = false
    this.newTask.archived = false

    if (this.newTask.deadline instanceof Date) {
      this.newTask.deadline = this.newTask.deadline.toISOString().split('T')[0];
    }

    this.tasks.unshift(this.newTask)

    this.ts.post(this.newTask).subscribe((task: Task) => {
      this.newTask = {};
      this.ngOnInit();
    })
  }

  handleChange(task: Task) {
    this.ts.put(task).subscribe({
      error: err => {
        alert(err)
        this.ngOnInit()
      }
    })
  }

  archiveCompleted() {
    if (!this.canArchiveCompleted()) {
      return;
    }

    const observables: Observable<any>[] = [];
    for (const task of this.tasks) {
      if (!task.completed) {
        continue;
      }
      
      task.archived = true;
      observables.push(this.ts.put(task));
    }

    forkJoin(observables).subscribe(() => {
      this.ngOnInit();
    })
  }
}
