import { Component, inject, Input, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommentService } from '../../../core/services/comment.service';
import { AuthService } from '../../../core/services/auth.service';
import { Comment } from '../../../core/models/comment.model';
import { InitialsPipe, RelativeTimePipe } from '../../../shared/pipes/task.pipes';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-comment-section',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, InitialsPipe, RelativeTimePipe, LoadingSpinnerComponent],
  template: `
    <div class="space-y-4">
      <h3 class="section-title flex items-center gap-2">
        <svg class="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-3 3v-3z"/>
        </svg>
        Comentarios
        @if (comments().length > 0) {
          <span class="badge bg-slate-700 text-slate-300">{{ comments().length }}</span>
        }
      </h3>

      <!-- Comments list -->
      @if (loading()) {
        <app-loading-spinner size="sm" message="Cargando comentarios..."></app-loading-spinner>
      } @else if (comments().length === 0) {
        <p class="text-slate-500 text-sm text-center py-4">Sin comentarios aún. ¡Sé el primero!</p>
      } @else {
        <div class="space-y-3 max-h-64 overflow-y-auto pr-1">
          @for (comment of comments(); track comment.id) {
            <div class="flex gap-3 animate-fade-in">
              <div class="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-violet-600 flex items-center justify-center text-xs font-bold text-white shrink-0 mt-0.5">
                {{ comment.author?.name | initials }}
              </div>
              <div class="flex-1 bg-slate-700/30 rounded-xl px-4 py-3 border border-slate-700/30">
                <div class="flex items-center justify-between mb-1">
                  <span class="text-sm font-semibold text-white">{{ comment.author?.name }}</span>
                  <span class="text-[11px] text-slate-500">{{ comment.created_at | relativeTime }}</span>
                </div>
                <p class="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">{{ comment.content }}</p>
              </div>
            </div>
          }
        </div>
      }

      <!-- Add comment form -->
      <form [formGroup]="form" (ngSubmit)="onSubmit()" class="flex gap-3 items-start pt-2 border-t border-slate-700/50">
        <div class="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-violet-600 flex items-center justify-center text-xs font-bold text-white shrink-0 mt-2">
          {{ auth.currentUser()?.name | initials }}
        </div>
        <div class="flex-1">
          <textarea formControlName="content" rows="2"
                    class="input-field resize-none text-sm"
                    placeholder="Escribe un comentario..."
                    (keydown.ctrl.enter)="onSubmit()"></textarea>
          <div class="flex items-center justify-between mt-2">
            <span class="text-xs text-slate-500">Ctrl+Enter para enviar</span>
            <button type="submit" class="btn-primary text-sm py-1.5 px-3"
                    [disabled]="form.invalid || submitting()">
              @if (submitting()) {
                <div class="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              }
              Enviar
            </button>
          </div>
        </div>
      </form>
    </div>
  `
})
export class CommentSectionComponent implements OnInit {
  @Input({ required: true }) taskId!: number;

  private commentService = inject(CommentService);
  auth = inject(AuthService);
  private fb = inject(FormBuilder);

  comments   = signal<Comment[]>([]);
  loading    = signal(false);
  submitting = signal(false);

  form = this.fb.group({ content: ['', [Validators.required, Validators.minLength(1)]] });

  ngOnInit() {
    this.loadComments();
  }

  loadComments() {
    this.loading.set(true);
    this.commentService.getComments(this.taskId).subscribe({
      next: (comments) => { this.comments.set(comments); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  onSubmit() {
    if (this.form.invalid) return;
    this.submitting.set(true);
    this.commentService.createComment({
      content: this.form.value.content!,
      task_id: this.taskId
    }).subscribe({
      next: (comment) => {
        this.comments.update(list => [...list, comment]);
        this.form.reset();
        this.submitting.set(false);
      },
      error: () => this.submitting.set(false)
    });
  }
}
