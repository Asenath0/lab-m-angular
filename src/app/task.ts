export interface Task {
  id?: number;
  title?: string;
  deadline?: Date | string;
  completed?: boolean;
  archived?: boolean;
}
