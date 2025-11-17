import Task from '../models/Task.js';

export async function createTask(req, res) {
  try {
    const { title, description, status, priority, dueDate, assignedTo } = req.body;
    if (!title || !assignedTo) return res.status(400).json({ message: 'Missing fields' });
    const task = await Task.create({
      title,
      description: description || '',
      status: status || 'todo',
      priority: priority || 'medium',
      dueDate: dueDate ? new Date(dueDate) : undefined,
      assignedTo,
      createdBy: req.user.id,
    });
    res.status(201).json(task);
  } catch (e) {
    res.status(500).json({ message: 'Create task failed' });
  }
}

export async function listTasks(req, res) {
  try {
    const query = req.user.role === 'leader' ? {} : { assignedTo: req.user.id };
    const tasks = await Task.find(query).populate('assignedTo', 'name email role').populate('createdBy', 'name email role').sort({ createdAt: -1 });
    res.json(tasks);
  } catch (e) {
    res.status(500).json({ message: 'List tasks failed' });
  }
}

export async function getTask(req, res) {
  try {
    const t = await Task.findById(req.params.id);
    if (!t) return res.status(404).json({ message: 'Not found' });
    if (req.user.role !== 'leader' && t.assignedTo.toString() !== req.user.id) return res.status(403).json({ message: 'Forbidden' });
    res.json(t);
  } catch (e) {
    res.status(500).json({ message: 'Get task failed' });
  }
}

export async function updateTask(req, res) {
  try {
    const t = await Task.findById(req.params.id);
    if (!t) return res.status(404).json({ message: 'Not found' });
    if (req.user.role === 'leader') {
      const fields = ['title', 'description', 'status', 'priority', 'dueDate', 'assignedTo'];
      fields.forEach((f) => {
        if (req.body[f] !== undefined) t[f] = f === 'dueDate' ? (req.body[f] ? new Date(req.body[f]) : undefined) : req.body[f];
      });
    } else {
      if (t.assignedTo.toString() !== req.user.id) return res.status(403).json({ message: 'Forbidden' });
      if (req.body.status) t.status = req.body.status;
    }
    await t.save();
    res.json(t);
  } catch (e) {
    res.status(500).json({ message: 'Update task failed' });
  }
}

export async function deleteTask(req, res) {
  try {
    const t = await Task.findById(req.params.id);
    if (!t) return res.status(404).json({ message: 'Not found' });
    if (req.user.role !== 'leader') return res.status(403).json({ message: 'Forbidden' });
    await t.deleteOne();
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ message: 'Delete task failed' });
  }
}
