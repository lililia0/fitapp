import { apiClient } from './client';

export interface Exercise {
  id: string;
  name: string;
  muscleGroup: string;
  equipment: string;
  difficulty: string;
  description: string;
}

export interface ProgramExercise {
  exerciseName: string;
  sets: number;
  reps: string;
  restSeconds: number;
}

export interface ProgramDay {
  dayNumber: number;
  name: string;
  exercises: ProgramExercise[];
}

export interface WorkoutProgram {
  id: string;
  userId: string;
  name: string;
  goal?: string;
  daysPerWeek?: number;
  durationWeeks?: number;
  days: ProgramDay[];
}

export interface WorkoutSession {
  id: string;
  programId?: string;
  programName?: string;
  date: string;
  isCompleted: boolean;
  durationMinutes?: number;
  createdAt: string;
}

export const workoutApi = {
  getExercises: (muscleGroup?: string) =>
    apiClient.get<Exercise[]>('/workout/exercises', { params: muscleGroup ? { muscleGroup } : {} }),

  getPrograms: () =>
    apiClient.get<WorkoutProgram[]>('/workout/programs'),

  createProgram: (dto: Partial<WorkoutProgram>) =>
    apiClient.post<WorkoutProgram>('/workout/programs', dto),

  getSessions: () =>
    apiClient.get<WorkoutSession[]>('/workout/sessions'),

  startSession: (dto: { programId: string; programName: string; date: string }) =>
    apiClient.post<WorkoutSession>('/workout/sessions', dto),

  completeSession: (sessionId: string) =>
    apiClient.put<WorkoutSession>(`/workout/sessions/${sessionId}/complete`, { durationMinutes: 0, exercises: [] }),
};
