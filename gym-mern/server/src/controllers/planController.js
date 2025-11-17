import Plan from '../models/Plan.js';

export async function createPlan(req, res) {
  try {
    const { title, days } = req.body;
    if (!title) return res.status(400).json({ message: 'Title is required' });
    const plan = await Plan.create({ title, days: Array.isArray(days) ? days : [], createdBy: req.user.id });
    res.status(201).json(plan);
  } catch (e) {
    res.status(500).json({ message: 'Create plan failed' });
  }
}

export async function listPlans(_req, res) {
  try {
    const plans = await Plan.find({}).sort({ createdAt: -1 });
    res.json(plans);
  } catch (e) {
    res.status(500).json({ message: 'List plans failed' });
  }
}

export async function getPlan(req, res) {
  try {
    const plan = await Plan.findById(req.params.id);
    if (!plan) return res.status(404).json({ message: 'Not found' });
    res.json(plan);
  } catch (e) {
    res.status(500).json({ message: 'Get plan failed' });
  }
}

export async function updatePlan(req, res) {
  try {
    const plan = await Plan.findById(req.params.id);
    if (!plan) return res.status(404).json({ message: 'Not found' });
    if (!['admin','trainer'].includes(req.user.role) || (req.user.role==='trainer' && plan.createdBy.toString()!==req.user.id)) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    if (req.body.title !== undefined) plan.title = req.body.title;
    if (req.body.days !== undefined && Array.isArray(req.body.days)) plan.days = req.body.days;
    await plan.save();
    res.json(plan);
  } catch (e) {
    res.status(500).json({ message: 'Update plan failed' });
  }
}

export async function deletePlan(req, res) {
  try {
    const plan = await Plan.findById(req.params.id);
    if (!plan) return res.status(404).json({ message: 'Not found' });
    if (!['admin','trainer'].includes(req.user.role) || (req.user.role==='trainer' && plan.createdBy.toString()!==req.user.id)) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    await plan.deleteOne();
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ message: 'Delete plan failed' });
  }
}
