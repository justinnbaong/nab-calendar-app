import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// Simple uid generator for server-side
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

// ── Tool definitions ──────────────────────────────────────────────────────
const TOOLS = [
  {
    name: 'create_task',
    description: 'Create a new task on the calendar and optionally assign it to a team member.',
    input_schema: {
      type: 'object',
      properties: {
        title:    { type: 'string', description: 'Task title' },
        date:     { type: 'string', description: 'Date in YYYY-MM-DD format' },
        time:     { type: 'string', description: 'Time in HH:MM 24h format (optional)' },
        personId: { type: 'string', description: 'ID of the person to assign the task to (optional)' },
        priority: { type: 'string', enum: ['high', 'medium', 'low'], description: 'Task priority' },
        desc:     { type: 'string', description: 'Optional task description' },
      },
      required: ['title', 'date'],
    },
  },
  {
    name: 'update_task',
    description: 'Update an existing task by its ID.',
    input_schema: {
      type: 'object',
      properties: {
        taskId:   { type: 'string', description: 'ID of the task to update' },
        title:    { type: 'string', description: 'New title (optional)' },
        date:     { type: 'string', description: 'New date in YYYY-MM-DD format (optional)' },
        time:     { type: 'string', description: 'New time in HH:MM format (optional)' },
        personId: { type: 'string', description: 'New person ID to assign to (optional)' },
        priority: { type: 'string', enum: ['high', 'medium', 'low'], description: 'New priority (optional)' },
        desc:     { type: 'string', description: 'New description (optional)' },
        completed:{ type: 'boolean', description: 'Mark complete/incomplete (optional)' },
      },
      required: ['taskId'],
    },
  },
  {
    name: 'delete_task',
    description: 'Delete a task by its ID.',
    input_schema: {
      type: 'object',
      properties: {
        taskId: { type: 'string', description: 'ID of the task to delete' },
      },
      required: ['taskId'],
    },
  },
  {
    name: 'add_person',
    description: 'Add a new team member to the calendar.',
    input_schema: {
      type: 'object',
      properties: {
        name:  { type: 'string', description: 'Full name of the person' },
        role:  { type: 'string', description: 'Job title or role (optional)' },
        color: {
          type: 'string',
          description: 'Hex color code for their calendar tag (e.g. #6366f1)',
          enum: ['#6366f1','#ec4899','#f97316','#eab308','#22c55e','#14b8a6','#3b82f6','#8b5cf6','#ef4444','#06b6d4'],
        },
      },
      required: ['name'],
    },
  },
];

// ── Tool executor (pure — returns action objects for the frontend) ─────────
function executeTool(name, input, people, tasks) {
  switch (name) {
    case 'create_task': {
      const task = {
        id: uid(),
        title: input.title,
        desc: input.desc || '',
        date: input.date,
        time: input.time || '',
        personId: input.personId || null,
        priority: input.priority || 'medium',
        completed: false,
      };
      return { ok: true, task };
    }
    case 'update_task': {
      const task = tasks.find(t => t.id === input.taskId);
      if (!task) return { ok: false, error: `Task ${input.taskId} not found` };
      const updated = {
        ...task,
        ...(input.title     !== undefined && { title: input.title }),
        ...(input.date      !== undefined && { date: input.date }),
        ...(input.time      !== undefined && { time: input.time }),
        ...(input.personId  !== undefined && { personId: input.personId }),
        ...(input.priority  !== undefined && { priority: input.priority }),
        ...(input.desc      !== undefined && { desc: input.desc }),
        ...(input.completed !== undefined && { completed: input.completed }),
      };
      return { ok: true, task: updated };
    }
    case 'delete_task': {
      const exists = tasks.find(t => t.id === input.taskId);
      if (!exists) return { ok: false, error: `Task ${input.taskId} not found` };
      return { ok: true, taskId: input.taskId };
    }
    case 'add_person': {
      const COLORS = ['#6366f1','#ec4899','#f97316','#eab308','#22c55e','#14b8a6','#3b82f6','#8b5cf6','#ef4444','#06b6d4'];
      const person = {
        id: uid(),
        name: input.name,
        role: input.role || '',
        color: input.color || COLORS[people.length % COLORS.length],
        visible: true,
      };
      return { ok: true, person };
    }
    default:
      return { ok: false, error: `Unknown tool: ${name}` };
  }
}

// ── Handler ───────────────────────────────────────────────────────────────
export default async function handler(req, res) {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { messages, people, tasks } = req.body;

  if (!process.env.ANTHROPIC_API_KEY) {
    return res.status(500).json({ error: 'ANTHROPIC_API_KEY not configured' });
  }

  // Build a readable context for Claude
  const peopleList = people.length
    ? people.map(p => `  - ${p.name} (${p.role || 'no role'}, id: ${p.id})`).join('\n')
    : '  (no team members yet)';

  const today = new Date().toISOString().slice(0, 10);
  const tasksList = tasks.length
    ? tasks.map(t => {
        const person = people.find(p => p.id === t.personId);
        return `  - [${t.id}] "${t.title}" on ${t.date}${t.time ? ' at ' + t.time : ''} — assigned to: ${person ? person.name : 'unassigned'} — priority: ${t.priority} — ${t.completed ? 'completed' : 'in progress'}`;
      }).join('\n')
    : '  (no tasks yet)';

  const system = `You are an AI scheduling assistant built into the Nab Calendar app. You help users manage their team's tasks and schedule with a friendly, concise tone.

Today's date: ${today}

## Current Team Members
${peopleList}

## Current Tasks
${tasksList}

## Your Capabilities
- Create, update, and delete tasks using the provided tools
- Add new team members
- Answer questions about the schedule
- Suggest optimal scheduling based on existing tasks

When you take an action, briefly confirm what you did. Keep responses short and helpful. If the user asks about the schedule, summarize it clearly. Always use person IDs (not names) when calling tools.`;

  // Build API messages (convert from our chat format)
  const apiMessages = messages.map(m => ({ role: m.role, content: m.content }));

  // ── Agentic loop ──────────────────────────────────────────────────────
  const actions = [];
  let loopTasks   = [...tasks];
  let loopPeople  = [...people];
  let finalText   = '';
  let iterations  = 0;

  try {
    while (iterations < 10) {
      iterations++;
      const response = await client.messages.create({
        model: 'claude-opus-4-6',
        max_tokens: 1024,
        system,
        tools: TOOLS,
        messages: apiMessages,
      });

      if (response.stop_reason === 'end_turn') {
        finalText = response.content
          .filter(b => b.type === 'text')
          .map(b => b.text)
          .join('');
        break;
      }

      if (response.stop_reason === 'tool_use') {
        apiMessages.push({ role: 'assistant', content: response.content });

        const toolResults = [];
        for (const block of response.content) {
          if (block.type !== 'tool_use') continue;

          const result = executeTool(block.name, block.input, loopPeople, loopTasks);
          actions.push({ tool: block.name, input: block.input, result });

          // Apply changes to local state so subsequent tool calls see updated data
          if (result.ok) {
            if (block.name === 'create_task')  loopTasks   = [...loopTasks, result.task];
            if (block.name === 'update_task')  loopTasks   = loopTasks.map(t => t.id === result.task.id ? result.task : t);
            if (block.name === 'delete_task')  loopTasks   = loopTasks.filter(t => t.id !== result.taskId);
            if (block.name === 'add_person')   loopPeople  = [...loopPeople, result.person];
          }

          toolResults.push({
            type: 'tool_result',
            tool_use_id: block.id,
            content: JSON.stringify(result),
          });
        }
        apiMessages.push({ role: 'user', content: toolResults });
        continue;
      }

      // Any other stop reason
      finalText = response.content
        .filter(b => b.type === 'text')
        .map(b => b.text)
        .join('');
      break;
    }
  } catch (err) {
    console.error('Claude API error:', err);
    return res.status(500).json({ error: err.message || 'Claude API error' });
  }

  return res.json({ reply: finalText, actions });
}
