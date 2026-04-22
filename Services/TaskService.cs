using TaskBoard.API.Models;

namespace TaskBoard.API.Services;

public interface ITaskService
{
    IEnumerable<TaskItem> GetAll();
    TaskItem? GetById(int id);
    TaskItem Create(CreateTaskRequest request);
    TaskItem? Update(int id, UpdateTaskRequest request);
    bool Delete(int id);
}

public class TaskService : ITaskService
{
    private readonly List<TaskItem> _tasks = new();
    private int _nextId = 1;

    public TaskService()
    {
        // Seed with sample data
        _tasks.AddRange(new[]
        {
            new TaskItem { Id = _nextId++, Title = "Design homepage mockup", Description = "Create wireframe and visual design for the main landing page.", Status = Models.TaskStatus.Done, AssignedTo = "Alice" },
            new TaskItem { Id = _nextId++, Title = "Setup CI/CD pipeline", Description = "Configure GitHub Actions for automated build and deployment.", Status = Models.TaskStatus.InProgress, AssignedTo = "Bob" },
            new TaskItem { Id = _nextId++, Title = "Write unit tests", Description = "Add test coverage for all service layer methods.", Status = Models.TaskStatus.InProgress, AssignedTo = "Alice" },
            new TaskItem { Id = _nextId++, Title = "Fix login bug", Description = "Users get logged out unexpectedly after 5 minutes.", Status = Models.TaskStatus.Todo, AssignedTo = "Charlie" },
            new TaskItem { Id = _nextId++, Title = "Update API documentation", Description = "Document all new endpoints added in the last sprint.", Status = Models.TaskStatus.Todo, AssignedTo = "" },
            new TaskItem { Id = _nextId++, Title = "Performance optimization", Description = "Improve page load time — currently averaging 4.2 seconds.", Status = Models.TaskStatus.Todo, AssignedTo = "Bob" },
        });
    }

    public IEnumerable<TaskItem> GetAll() => _tasks.AsReadOnly();

    public TaskItem? GetById(int id) => _tasks.FirstOrDefault(t => t.Id == id);

    public TaskItem Create(CreateTaskRequest request)
    {
        var task = new TaskItem
        {
            Id = _nextId++,
            Title = request.Title,
            Description = request.Description,
            AssignedTo = request.AssignedTo,
            Status = Models.TaskStatus.Todo,
            CreatedAt = DateTime.UtcNow
        };
        _tasks.Add(task);
        return task;
    }

    public TaskItem? Update(int id, UpdateTaskRequest request)
    {
        var task = GetById(id);
        if (task is null) return null;

        if (request.Title is not null) task.Title = request.Title;
        if (request.Description is not null) task.Description = request.Description;
        if (request.Status.HasValue) task.Status = request.Status.Value;
        if (request.AssignedTo is not null) task.AssignedTo = request.AssignedTo;
        task.UpdatedAt = DateTime.UtcNow;

        return task;
    }

    public bool Delete(int id)
    {
        var task = GetById(id);
        if (task is null) return false;
        _tasks.Remove(task);
        return true;
    }
}
