import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { ActionButton, BackButton, Badge, ErrorMessage, Field, Screen, SectionHeading, Surface, TextBlock } from '@/components/ui';
import { api } from '@/lib/api';
import { usePingoTheme } from '@/lib/theme';
import type { Habit, LifeGoal, LifeProject } from '@/lib/types';

type Tab = 'goals' | 'projects' | 'habits';
type Editor = { kind: Tab; id?: string } | null;

const tabs: { key: Tab; label: string }[] = [
  { key: 'goals', label: 'Goals' },
  { key: 'projects', label: 'Projects' },
  { key: 'habits', label: 'Habits' },
];

function dateInTimezone(timezone: string) {
  const values = Object.fromEntries(
    new Intl.DateTimeFormat('en', { timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit' })
      .formatToParts(new Date()).map((part) => [part.type, part.value]),
  );
  return `${values.year}-${values.month}-${values.day}`;
}

export default function LifePlannerScreen() {
  const route = useLocalSearchParams<{ tab?: string; projectId?: string; habitId?: string }>();
  const initialTab: Tab = route.tab === 'projects' || route.tab === 'habits' ? route.tab : 'goals';
  return <LifePlannerContent
    key={`${initialTab}:${route.projectId ?? ''}:${route.habitId ?? ''}`}
    initialTab={initialTab}
    projectId={route.projectId ?? null}
    habitId={route.habitId ?? null}
  />;
}

function LifePlannerContent({ initialTab, projectId, habitId }: { initialTab: Tab; projectId: string | null; habitId: string | null }) {
  const colors = usePingoTheme();
  const client = useQueryClient();
  const [tab, setTab] = useState<Tab>(initialTab);
  const [editor, setEditor] = useState<Editor>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [priority, setPriority] = useState(3);
  const [goalId, setGoalId] = useState<string | null>(null);
  const [frequency, setFrequency] = useState<'daily' | 'weekly'>('daily');
  const [targetPerWeek, setTargetPerWeek] = useState('3');
  const [selectedProject, setSelectedProject] = useState<string | null>(projectId);
  const highlightedHabit = habitId;
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDueDate, setTaskDueDate] = useState('');
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const goalsQuery = useQuery({ queryKey: ['life', 'goals'], queryFn: () => api.lifeGoals() });
  const projectsQuery = useQuery({ queryKey: ['life', 'projects'], queryFn: () => api.lifeProjects() });
  const habitsQuery = useQuery({ queryKey: ['life', 'habits'], queryFn: () => api.habits() });
  const tasksQuery = useQuery({
    queryKey: ['life', 'project-tasks', selectedProject],
    queryFn: () => api.lifeProjectTasks(selectedProject!),
    enabled: !!selectedProject,
  });
  const goals = goalsQuery.data ?? [];
  const projects = projectsQuery.data ?? [];
  const habits = habitsQuery.data ?? [];
  const busy = goalsQuery.isLoading || projectsQuery.isLoading || habitsQuery.isLoading;
  const queryError = goalsQuery.error ?? projectsQuery.error ?? habitsQuery.error;

  const invalidate = async () => {
    await Promise.all([
      client.invalidateQueries({ queryKey: ['life'] }),
      client.invalidateQueries({ queryKey: ['dashboard'] }),
    ]);
  };

  const save = useMutation({
    mutationFn: async () => {
      if (!title.trim() || !editor) throw new Error('Add a title first.');
      if (editor.kind === 'goals') {
        const payload = { title: title.trim(), description, target_date: targetDate.trim() || null, priority };
        return editor.id ? api.updateLifeGoal(editor.id, payload) : api.createLifeGoal(payload);
      }
      if (editor.kind === 'projects') {
        const payload = { title: title.trim(), description, goal_id: goalId, due_date: targetDate.trim() || null };
        return editor.id ? api.updateLifeProject(editor.id, payload) : api.createLifeProject(payload);
      }
      const payload = {
        title: title.trim(), description, frequency,
        target_per_week: frequency === 'daily' ? 7 : Number(targetPerWeek),
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
      };
      return editor.id ? api.updateHabit(editor.id, payload) : api.createHabit(payload);
    },
    onSuccess: () => { setActionError(null); setEditor(null); void invalidate(); },
    onError: (error) => setActionError(error instanceof Error ? error.message : 'Could not save this item.'),
  });

  const createTask = useMutation({
    mutationFn: () => {
      if (!selectedProject || !taskTitle.trim()) throw new Error('Write a task title first.');
      return api.createLifeProjectTask(selectedProject, { title: taskTitle.trim(), due_date: taskDueDate.trim() || null });
    },
    onSuccess: () => { setTaskTitle(''); setTaskDueDate(''); setActionError(null); void invalidate(); },
    onError: (error) => setActionError(error instanceof Error ? error.message : 'Could not add this task.'),
  });

  const updateTask = useMutation({
    mutationFn: () => {
      if (!editingTaskId || !taskTitle.trim()) throw new Error('Write a task title first.');
      return api.updateLifeProjectTask(editingTaskId, { title: taskTitle.trim(), due_date: taskDueDate.trim() || null });
    },
    onSuccess: () => { setEditingTaskId(null); setTaskTitle(''); setTaskDueDate(''); setActionError(null); void invalidate(); },
    onError: (error) => setActionError(error instanceof Error ? error.message : 'Could not update this task.'),
  });

  const markTask = useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'open' | 'done' | 'archived' }) => api.updateLifeProjectTask(id, { status }),
    onSuccess: () => { setActionError(null); void invalidate(); },
    onError: (error) => setActionError(error instanceof Error ? error.message : 'Could not update this task.'),
  });

  const logHabit = useMutation({
    mutationFn: ({ habit, completed }: { habit: Habit; completed: boolean }) => api.setHabitCheckIn(habit.id, {
      day: dateInTimezone(habit.timezone), completed,
    }),
    onSuccess: () => { setActionError(null); void invalidate(); },
    onError: (error) => setActionError(error instanceof Error ? error.message : 'Could not save this check-in.'),
  });

  const startCreate = (kind: Tab) => {
    setTab(kind);
    setTitle('');
    setDescription('');
    setTargetDate('');
    setPriority(3);
    setGoalId(null);
    setFrequency('daily');
    setTargetPerWeek('3');
    setEditor({ kind });
  };

  const editGoal = (goal: LifeGoal) => {
    setTitle(goal.title);
    setDescription(goal.description);
    setTargetDate(goal.target_date ?? '');
    setPriority(goal.priority);
    setEditor({ kind: 'goals', id: goal.id });
  };

  const editProject = (project: LifeProject) => {
    setTitle(project.title);
    setDescription(project.description);
    setTargetDate(project.due_date ?? '');
    setGoalId(project.goal_id);
    setEditor({ kind: 'projects', id: project.id });
  };

  const editHabit = (habit: Habit) => {
    setTitle(habit.title);
    setDescription(habit.description);
    setFrequency(habit.frequency);
    setTargetPerWeek(String(habit.target_per_week));
    setEditor({ kind: 'habits', id: habit.id });
  };

  const statusMutation = useMutation({
    mutationFn: async ({ kind, id, status }: { kind: Tab; id: string; status: string }) => {
      if (kind === 'goals') return api.updateLifeGoal(id, { status: status as LifeGoal['status'] });
      if (kind === 'projects') return api.updateLifeProject(id, { status: status as LifeProject['status'] });
      return api.updateHabit(id, { status: status as Habit['status'] });
    },
    onSuccess: () => { setActionError(null); void invalidate(); },
    onError: (error) => setActionError(error instanceof Error ? error.message : 'Could not update the status.'),
  });

  const dateField = (label: string) => (
    <Field label={label} value={targetDate} onChangeText={setTargetDate} placeholder="YYYY-MM-DD" autoCapitalize="none" />
  );

  return (
    <Screen>
      <BackButton title="Back to Life" onPress={() => router.back()} />
      <View style={{ marginTop: 8, marginBottom: 18 }}>
        <TextBlock size="eyebrow" color={colors.accent}>LONG-TERM PLANS</TextBlock>
        <TextBlock size="title" style={{ marginTop: 4 }}>Goals & habits</TextBlock>
        <TextBlock color={colors.secondary} style={{ marginTop: 4 }}>Turn a goal into projects, then keep a steady rhythm.</TextBlock>
      </View>

      <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
        {tabs.map((item) => {
          const active = item.key === tab;
          return <Pressable key={item.key} accessibilityRole="tab" accessibilityState={{ selected: active }} onPress={() => { setTab(item.key); setEditor(null); setActionError(null); }}
            style={{ flex: 1, minHeight: 44, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: active ? colors.accentSolid : colors.surface, borderWidth: 1, borderColor: active ? colors.accentSolid : colors.border }}>
            <TextBlock size="small" color={active ? colors.onAccent : colors.secondary} style={{ fontWeight: active ? '700' : '500' }}>{item.label}</TextBlock>
          </Pressable>;
        })}
      </View>

      {editor ? <Surface style={{ gap: 11, marginBottom: 17 }}>
        <SectionHeading title={`${editor.id ? 'Edit' : 'Create'} ${editor.kind === 'goals' ? 'goal' : editor.kind === 'projects' ? 'project' : 'habit'}`} />
        <Field label="Title" value={title} onChangeText={setTitle} placeholder={editor.kind === 'goals' ? 'Run my first 10K' : editor.kind === 'projects' ? 'Build a running routine' : 'Go for a walk'} />
        <Field label="Details" value={description} onChangeText={setDescription} placeholder="What would make this meaningful?" multiline />
        {editor.kind === 'goals' ? <>
          {dateField('Target date (optional)')}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
            <TextBlock size="small" color={colors.secondary}>Priority</TextBlock>
            {[1, 2, 3, 4, 5].map((value) => <Pressable key={value} accessibilityRole="button" accessibilityLabel={`Priority ${value}`} accessibilityState={{ selected: priority === value }} onPress={() => setPriority(value)} style={{ width: 37, height: 37, borderRadius: 19, alignItems: 'center', justifyContent: 'center', backgroundColor: priority === value ? colors.accentSolid : colors.surfaceMuted }}><TextBlock size="small" color={priority === value ? colors.onAccent : colors.secondary}>{value}</TextBlock></Pressable>)}
          </View>
        </> : null}
        {editor.kind === 'projects' ? <>
          {dateField('Due date (optional)')}
          <TextBlock size="small" color={colors.secondary}>Connected goal</TextBlock>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7 }}>
            <Pressable onPress={() => setGoalId(null)} style={{ borderRadius: 13, borderWidth: 1, borderColor: !goalId ? colors.accent : colors.border, paddingHorizontal: 11, paddingVertical: 8 }}><TextBlock size="small">No goal</TextBlock></Pressable>
            {goals.map((goal) => <Pressable key={goal.id} accessibilityRole="button" onPress={() => setGoalId(goal.id)} style={{ borderRadius: 13, borderWidth: 1, borderColor: goalId === goal.id ? colors.accent : colors.border, paddingHorizontal: 11, paddingVertical: 8 }}><TextBlock size="small" numberOfLines={1}>{goal.title}</TextBlock></Pressable>)}
          </View>
        </> : null}
        {editor.kind === 'habits' ? <>
          <TextBlock size="small" color={colors.secondary}>Schedule</TextBlock>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {(['daily', 'weekly'] as const).map((value) => <Pressable key={value} accessibilityRole="button" accessibilityState={{ selected: frequency === value }} onPress={() => setFrequency(value)} style={{ borderRadius: 14, paddingHorizontal: 15, paddingVertical: 10, backgroundColor: frequency === value ? colors.accentSoft : colors.surfaceMuted }}><TextBlock size="small" color={frequency === value ? colors.accent : colors.secondary}>{value === 'daily' ? 'Every day' : 'Weekly target'}</TextBlock></Pressable>)}
          </View>
          {frequency === 'weekly' ? <Field label="Times per week" value={targetPerWeek} onChangeText={setTargetPerWeek} keyboardType="decimal-pad" /> : null}
        </> : null}
        <ErrorMessage message={actionError} />
        <View style={{ flexDirection: 'row', gap: 9 }}>
          <View style={{ flex: 1 }}><ActionButton title="Cancel" variant="secondary" onPress={() => { setEditor(null); setActionError(null); }} /></View>
          <View style={{ flex: 1 }}><ActionButton title={editor.id ? 'Save changes' : 'Create'} onPress={() => save.mutate()} busy={save.isPending} /></View>
        </View>
      </Surface> : null}

      <ErrorMessage message={queryError instanceof Error ? queryError.message : actionError} />
      {busy ? <Surface><TextBlock color={colors.secondary}>Loading your plans…</TextBlock></Surface> : null}

      {tab === 'goals' ? <>
        <SectionHeading title="Your goals" action={<Pressable accessibilityRole="button" onPress={() => startCreate('goals')}><TextBlock size="small" color={colors.accent}>+ Add goal</TextBlock></Pressable>} />
        {!busy && !goalsQuery.isError && goals.length === 0 ? <Surface style={{ gap: 10, alignItems: 'flex-start' }}><TextBlock size="subheading" style={{ fontWeight: '600' }}>Choose something to work toward</TextBlock><TextBlock color={colors.secondary}>A clear goal can connect to projects and their smaller steps.</TextBlock><ActionButton title="Create your first goal" icon="add" onPress={() => startCreate('goals')} /></Surface> : null}
        {goals.map((goal) => {
          const ratio = goal.task_count ? goal.completed_task_count / goal.task_count : goal.status === 'completed' ? 1 : 0;
          return <Surface key={goal.id} style={{ gap: 9, marginBottom: 10 }}>
            <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}><View style={{ flex: 1 }}><TextBlock size="subheading" style={{ fontWeight: '600' }}>{goal.title}</TextBlock>{goal.description ? <TextBlock size="small" color={colors.secondary} style={{ marginTop: 3 }}>{goal.description}</TextBlock> : null}</View><Badge tone={goal.status === 'completed' ? 'success' : 'neutral'}>{goal.status}</Badge></View>
            <TextBlock size="small" color={colors.secondary}>{goal.project_count} projects · {goal.completed_task_count}/{goal.task_count} steps complete{goal.target_date ? ` · due ${goal.target_date}` : ''}</TextBlock>
            <View accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(ratio * 100) }} style={{ height: 7, backgroundColor: colors.surfaceMuted, borderRadius: 6, overflow: 'hidden' }}><View style={{ width: `${Math.round(ratio * 100)}%`, height: '100%', backgroundColor: colors.accentSolid }} /></View>
            <View style={{ flexDirection: 'row', gap: 17 }}><Pressable accessibilityRole="button" onPress={() => editGoal(goal)}><TextBlock size="small" color={colors.accent}>Edit</TextBlock></Pressable><Pressable accessibilityRole="button" onPress={() => statusMutation.mutate({ kind: 'goals', id: goal.id, status: goal.status === 'completed' ? 'active' : 'completed' })}><TextBlock size="small" color={colors.accent}>{goal.status === 'completed' ? 'Reopen' : 'Complete'}</TextBlock></Pressable><Pressable accessibilityRole="button" onPress={() => statusMutation.mutate({ kind: 'goals', id: goal.id, status: 'archived' })}><TextBlock size="small" color={colors.secondary}>Archive</TextBlock></Pressable></View>
          </Surface>;
        })}
      </> : null}

      {tab === 'projects' ? <>
        <SectionHeading title="Projects" action={<Pressable accessibilityRole="button" onPress={() => startCreate('projects')}><TextBlock size="small" color={colors.accent}>+ Add project</TextBlock></Pressable>} />
        {!busy && !projectsQuery.isError && projects.length === 0 ? <Surface style={{ gap: 10 }}><TextBlock size="subheading" style={{ fontWeight: '600' }}>Make a goal actionable</TextBlock><TextBlock color={colors.secondary}>Projects hold the next steps and can be connected to a goal.</TextBlock><ActionButton title="Create a project" icon="add" onPress={() => startCreate('projects')} /></Surface> : null}
        {projects.map((project) => <Surface key={project.id} style={{ gap: 9, marginBottom: 10 }}>
          <Pressable accessibilityRole="button" accessibilityState={{ expanded: selectedProject === project.id }} onPress={() => setSelectedProject(selectedProject === project.id ? null : project.id)} style={{ flexDirection: 'row', alignItems: 'center', gap: 9 }}><View style={{ flex: 1 }}><TextBlock size="subheading" style={{ fontWeight: '600' }}>{project.title}</TextBlock>{project.description ? <TextBlock size="small" color={colors.secondary} style={{ marginTop: 3 }}>{project.description}</TextBlock> : null}</View><Badge tone={project.status === 'completed' ? 'success' : 'neutral'}>{project.status}</Badge></Pressable>
          <TextBlock size="small" color={colors.secondary}>{project.completed_task_count}/{project.task_count} steps complete{project.due_date ? ` · due ${project.due_date}` : ''}</TextBlock>
          {project.goal_id ? <TextBlock size="small" color={colors.accent}>Goal: {goals.find((goal) => goal.id === project.goal_id)?.title ?? 'Connected'}</TextBlock> : null}
          <View style={{ flexDirection: 'row', gap: 17 }}><Pressable accessibilityRole="button" onPress={() => editProject(project)}><TextBlock size="small" color={colors.accent}>Edit</TextBlock></Pressable><Pressable accessibilityRole="button" onPress={() => statusMutation.mutate({ kind: 'projects', id: project.id, status: project.status === 'completed' ? 'active' : 'completed' })}><TextBlock size="small" color={colors.accent}>{project.status === 'completed' ? 'Reopen' : 'Complete'}</TextBlock></Pressable><Pressable accessibilityRole="button" onPress={() => setSelectedProject(project.id)}><TextBlock size="small" color={colors.secondary}>{selectedProject === project.id ? 'Hide steps' : 'View steps'}</TextBlock></Pressable></View>
          {selectedProject === project.id ? <View style={{ gap: 9, paddingTop: 8, borderTopWidth: 1, borderTopColor: colors.border }}>
            {tasksQuery.isLoading ? <TextBlock size="small" color={colors.secondary}>Loading steps…</TextBlock> : null}
            {(tasksQuery.data ?? []).filter((task) => task.status !== 'archived').map((task) => <View key={task.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: task.status === 'done' }} accessibilityLabel={`Mark ${task.title} ${task.status === 'done' ? 'open' : 'done'}`} onPress={() => markTask.mutate({ id: task.id, status: task.status === 'done' ? 'open' : 'done' })} style={{ width: 27, height: 27, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: task.status === 'done' ? colors.accentSoft : colors.surfaceMuted }}><TextBlock size="small" color={colors.accent}>{task.status === 'done' ? '✓' : ' '}</TextBlock></Pressable>
              <View style={{ flex: 1 }}><TextBlock size="small" color={task.status === 'done' ? colors.secondary : colors.text} style={{ textDecorationLine: task.status === 'done' ? 'line-through' : 'none' }}>{task.title}</TextBlock>{task.due_date ? <TextBlock size="eyebrow" color={colors.secondary}>Due {task.due_date}</TextBlock> : null}</View>
              <Pressable accessibilityRole="button" accessibilityLabel={`Edit ${task.title}`} onPress={() => { setEditingTaskId(task.id); setTaskTitle(task.title); setTaskDueDate(task.due_date ?? ''); }} hitSlop={7}><TextBlock size="small" color={colors.accent}>Edit</TextBlock></Pressable>
              <Pressable accessibilityRole="button" accessibilityLabel={`Archive ${task.title}`} onPress={() => markTask.mutate({ id: task.id, status: 'archived' })} hitSlop={7}><TextBlock size="small" color={colors.secondary}>Archive</TextBlock></Pressable>
            </View>)}
            {!tasksQuery.isLoading && (tasksQuery.data ?? []).length === 0 ? <TextBlock size="small" color={colors.secondary}>No steps yet. Add the first one below.</TextBlock> : null}
            <Field label={editingTaskId ? 'Edit step' : 'Next step'} value={taskTitle} onChangeText={setTaskTitle} placeholder="Write one small action" onSubmitEditing={() => editingTaskId ? updateTask.mutate() : createTask.mutate()} />
            <Field label="Due date (optional)" value={taskDueDate} onChangeText={setTaskDueDate} placeholder="YYYY-MM-DD" />
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <View style={{ flex: 1 }}><ActionButton title={editingTaskId ? 'Save step' : 'Add project step'} variant="secondary" onPress={() => editingTaskId ? updateTask.mutate() : createTask.mutate()} busy={createTask.isPending || updateTask.isPending} /></View>
              {editingTaskId ? <View style={{ flex: 1 }}><ActionButton title="Cancel edit" variant="secondary" onPress={() => { setEditingTaskId(null); setTaskTitle(''); setTaskDueDate(''); }} /></View> : null}
            </View>
          </View> : null}
        </Surface>)}
      </> : null}

      {tab === 'habits' ? <>
        <SectionHeading title="Habits" action={<Pressable accessibilityRole="button" onPress={() => startCreate('habits')}><TextBlock size="small" color={colors.accent}>+ Add habit</TextBlock></Pressable>} />
        {!busy && !habitsQuery.isError && habits.length === 0 ? <Surface style={{ gap: 10 }}><TextBlock size="subheading" style={{ fontWeight: '600' }}>Build a rhythm that works for you</TextBlock><TextBlock color={colors.secondary}>Choose a daily habit or set a weekly target, then check in when it is done.</TextBlock><ActionButton title="Create a habit" icon="add" onPress={() => startCreate('habits')} /></Surface> : null}
        {habits.map((habit) => <Surface key={habit.id} style={{ gap: 9, marginBottom: 10, borderColor: highlightedHabit === habit.id ? colors.accent : colors.border }}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}><View style={{ flex: 1 }}><TextBlock size="subheading" style={{ fontWeight: '600' }}>{habit.title}</TextBlock>{habit.description ? <TextBlock size="small" color={colors.secondary} style={{ marginTop: 3 }}>{habit.description}</TextBlock> : null}</View><Badge>{habit.frequency === 'daily' ? 'Daily' : `${habit.target_per_week}× / week`}</Badge></View>
          <TextBlock size="small" color={colors.secondary}>{habit.completed_last_7_days} completed in the last 7 days · target {habit.target_per_week}</TextBlock>
          <View style={{ flexDirection: 'row', gap: 8 }}><View style={{ flex: 1 }}><ActionButton title={habit.done_today ? 'Undo today’s check-in' : 'Done for today'} variant={habit.done_today ? 'secondary' : 'primary'} onPress={() => logHabit.mutate({ habit, completed: !habit.done_today })} busy={logHabit.isPending && logHabit.variables?.habit.id === habit.id} /></View><Pressable accessibilityRole="button" accessibilityLabel={`Edit ${habit.title}`} onPress={() => editHabit(habit)} style={{ minWidth: 54, minHeight: 50, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border, borderRadius: 15 }}><TextBlock size="small" color={colors.accent}>Edit</TextBlock></Pressable><Pressable accessibilityRole="button" accessibilityLabel={`Archive ${habit.title}`} onPress={() => statusMutation.mutate({ kind: 'habits', id: habit.id, status: 'archived' })} style={{ minWidth: 54, minHeight: 50, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border, borderRadius: 15 }}><TextBlock size="small" color={colors.secondary}>Archive</TextBlock></Pressable></View>
        </Surface>)}
      </> : null}
    </Screen>
  );
}
