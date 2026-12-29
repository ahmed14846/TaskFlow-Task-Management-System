from django.contrib.auth.decorators import login_required
from django.db.models import Q
from django.shortcuts import render
from django.utils import timezone
from rest_framework import permissions, viewsets
from django.shortcuts import redirect
from .forms import TaskForm

from .models import Task
from .serializers import TaskSerializer


class TaskPermission(permissions.IsAuthenticated):
    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS or obj.owner == request.user:
            return True
        return request.method == 'PATCH' and set(request.data) == {'status'}


class TaskViewSet(viewsets.ModelViewSet):
    queryset = Task.objects.all()
    serializer_class = TaskSerializer
    permission_classes = [TaskPermission]

    def get_queryset(self):
        user = self.request.user
        return Task.objects.filter(Q(owner=user) | Q(assigned_to=user))

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)


@login_required(login_url='/api-auth/login/')
def home(request):
    form = TaskForm(request.POST or None)
    if request.method == 'POST' and form.is_valid():
        task = form.save(commit=False)
        task.owner = request.user
        task.save()
        return redirect('home')
    tasks = Task.objects.filter(Q(owner=request.user) | Q(assigned_to=request.user))
    today = timezone.localdate()
    return render(request, 'tasks/index.html', {'tasks': tasks, 'today': today, 'form': form})