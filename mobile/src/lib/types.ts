export type User = { id: string; email: string; timezone: string; ai_external_consent: boolean };

export type Capture = {
  id: string;
  title: string;
  kind: 'note' | 'link' | 'screenshot' | 'document';
  body: string;
  extracted_text: string;
  category: string;
  summary: string;
  entities: { name: string; type: string; source_quote: string }[];
  date_suggestions: { date: string; label: string; source_quote: string; confidence: number }[];
  ai_provider: string | null;
  source_url: string | null;
  original_filename: string | null;
  content_type: string | null;
  ocr_status: string;
  status: string;
  attachment_url: string | null;
  created_at: string;
  updated_at: string;
  similarity?: number;
};

export type Reminder = {
  id: string;
  capture_id: string | null;
  trip_id: string | null;
  title: string;
  note: string;
  kind: 'deadline' | 'payment' | 'appointment' | 'trip';
  due_at: string;
  amount: number | null;
  currency: string | null;
  recurrence: 'none' | 'weekly' | 'monthly' | 'yearly';
  recurrence_timezone: string;
  reminder_offsets_minutes: number[];
  payment_state: 'upcoming' | 'due' | 'overdue' | null;
  status: string;
  confirmed_at: string | null;
  completed_at: string | null;
};

export type TripBooking = {
  id: string;
  trip_id: string;
  capture_id: string | null;
  kind: 'flight' | 'hotel' | 'transport' | 'other';
  title: string;
  confirmation_reference: string | null;
  departure_at: string | null;
  arrival_at: string | null;
  departure_timezone: string | null;
  arrival_timezone: string | null;
  from_location: string | null;
  to_location: string | null;
  notes: string;
  created_at: string;
};

export type TripChecklistItem = {
  id: string;
  trip_id: string;
  title: string;
  category: 'documents' | 'booking' | 'packing' | 'preparation' | 'other';
  completed: boolean;
  completed_at: string | null;
  created_at: string;
};

export type Trip = {
  id: string;
  title: string;
  destination: string;
  starts_at: string;
  ends_at: string;
  timezone: string;
  notes: string;
  status: string;
  bookings: TripBooking[];
  checklist: TripChecklistItem[];
  created_at: string;
  updated_at: string;
};

export type PaymentHistoryItem = {
  id: string;
  reminder_id: string;
  due_at: string;
  paid_at: string;
  amount: number | null;
  currency: string | null;
};

export type PaymentOverview = {
  month: string;
  upcoming: Reminder[];
  month_paid: { currency: string; amount: number; count: number; amount_count: number }[];
  history: PaymentHistoryItem[];
};

export type LifeGoal = {
  id: string;
  title: string;
  description: string;
  target_date: string | null;
  priority: number;
  status: 'active' | 'paused' | 'completed' | 'archived';
  project_count: number;
  task_count: number;
  completed_task_count: number;
  created_at: string;
  updated_at: string;
};

export type LifeProject = {
  id: string;
  goal_id: string | null;
  title: string;
  description: string;
  starts_on: string | null;
  due_date: string | null;
  status: 'active' | 'paused' | 'completed' | 'archived';
  task_count: number;
  completed_task_count: number;
  created_at: string;
  updated_at: string;
};

export type LifeProjectTask = {
  id: string;
  project_id: string;
  title: string;
  due_date: string | null;
  status: 'open' | 'done' | 'archived';
  position: number;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
};

export type Habit = {
  id: string;
  title: string;
  description: string;
  frequency: 'daily' | 'weekly';
  target_per_week: number;
  starts_on: string;
  reminder_time: string | null;
  timezone: string;
  status: 'active' | 'archived';
  done_today: boolean;
  completed_last_7_days: number;
  created_at: string;
  updated_at: string;
};

export type HabitCheckIn = {
  id: string;
  habit_id: string;
  day: string;
  completed: boolean;
  note: string;
  created_at: string;
  updated_at: string;
};

export type Dashboard = {
  today: string;
  needs_attention: Reminder[];
  upcoming: Reminder[];
  upcoming_trips: Trip[];
  recent_captures: Capture[];
  suggested_actions: SuggestedAction[];
};

export type SuggestedAction = {
  target_type: 'reminder' | 'project_task' | 'habit';
  target_id: string;
  project_id: string | null;
  title: string;
  reason: string;
  due_date: string | null;
};

export type AgentSource = {
  type: 'capture' | 'reminder' | 'trip';
  id: string;
  title: string;
  detail: string;
};

export type AgentResult = {
  request_id: string;
  state: 'completed' | 'unsupported';
  verified: boolean;
  tool: {
    id: 'dashboard.read' | 'reminders.list' | 'memory.search';
    required_permission: 'pingo.read';
    risk: 'read_only';
    confirmation_required: false;
    timeout_seconds: number;
    idempotency: string;
    verification: string;
  } | null;
  message: string;
  sources: AgentSource[];
  completed_at: string | null;
};

